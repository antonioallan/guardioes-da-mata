// Inicialização e laço principal.
(function () {
  var armazenamento = (function () { try { var s = window.localStorage; s.setItem('__t', '1'); s.removeItem('__t'); return s; } catch (e) { var m = {}; return { getItem: function (k) { return m[k] || null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } }; } })();
  var ultimo = 0;
  function laco(t) {
    var dt = Math.min(0.1, (t - ultimo) / 1000 || 0.016); ultimo = t;
    try { UI.quadro(dt); } catch (e) { if (!laco.erro) { laco.erro = 1; console.error(e); } }
    requestAnimationFrame(laco);
  }
  function inicio() { UI.iniciar(armazenamento); requestAnimationFrame(laco); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicio); else inicio();
})();
