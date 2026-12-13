/* Veri katmanı: Supabase (herkese açık okuma) varsa oradan, yoksa/ulaşılamazsa gömülü örnekten okur. */
(function () {
  var C = window.VELORK_CONFIG || {};
  var SEED = window.VELORK_SEED;
  var sb = C.supabase && C.supabase.url && C.supabase.anonKey ? C.supabase : null;

  function request(path, opts) {
    opts = opts || {};
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 7000) : null;
    var headers = Object.assign({ apikey: sb.anonKey, Authorization: 'Bearer ' + sb.anonKey }, opts.headers || {});
    return fetch(sb.url.replace(/\/$/, '') + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    });
  }

  function fromRow(r) {
    return {
      id: r.id, category: r.category, sort: r.sort || 0, active: r.active !== false, inStock: r.in_stock !== false,
      series: r.series || '', name: r.name || '', subtitle: r.subtitle || '', description: r.description || '',
      notes: Array.isArray(r.notes) ? r.notes : [], roastLevel: r.roast_level || 0, roastLabel: r.roast_label || '',
      weights: Array.isArray(r.weights) ? r.weights : [], grinds: Array.isArray(r.grinds) ? r.grinds : [],
      image: r.image || '', imagePos: r.image_pos || '50% 50%'
    };
  }

  window.VelorkStore = {
    hasBackend: !!sb,
    load: function () {
      var fallback = { products: SEED.products.filter(function (p) { return p.active; }), settings: SEED.settings, source: 'seed' };
      if (!sb) return Promise.resolve(fallback);
      return Promise.all([
        request('products?select=*&active=eq.true&order=sort.asc,created_at.asc'),
        request('site_settings?id=eq.1&select=data')
      ]).then(function (res) {
        var settings = Object.assign({}, SEED.settings, (res[1] && res[1][0] && res[1][0].data) || {});
        return { products: res[0].map(fromRow), settings: settings, source: 'db' };
      }).catch(function (e) {
        if (window.console) console.warn('Veritabanına ulaşılamadı, örnek veri gösteriliyor:', e.message);
        return fallback;
      });
    },
    subscribe: function (email) {
      if (!sb) return Promise.reject(new Error('backend yok'));
      return request('newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ email: email, consent: true })
      });
    }
  };
})();
