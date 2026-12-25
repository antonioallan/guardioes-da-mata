// Salvamento e progressão (sem DOM). O armazenamento é injetado.
var Salvar = {
  CHAVE: 'guardioes-da-mata', VERSAO: 1,
  padrao: function () {
    return { v: 1, fases: {}, gastos: { saci: 0, iara: 0, boitata: 0, caipora: 0, curupira: 0, magias: 0 }, vistos: {}, opcoes: { musica: 0.6, efeitos: 0.8, tremor: true }, dif: 'normal', tutorialFeito: false };
  },
  carregar: function (storage) {
    var p = Salvar.padrao();
    try {
      var s = storage.getItem(Salvar.CHAVE);
      if (!s) return p;
      var o = JSON.parse(s);
      if (!o || o.v !== Salvar.VERSAO || typeof o !== 'object') return p;
      var r = Object.assign(p, o);
      r.gastos = Object.assign(Salvar.padrao().gastos, o.gastos || {});
      r.opcoes = Object.assign(Salvar.padrao().opcoes, o.opcoes || {});
      if (!r.fases || typeof r.fases !== 'object') r.fases = {};
      if (!r.vistos || typeof r.vistos !== 'object') r.vistos = {};
      return r;
    } catch (e) { return p; }
  },
  salvar: function (est, storage) {
    try { storage.setItem(Salvar.CHAVE, JSON.stringify(est)); return true; } catch (e) { return false; }
  },
  estrelasDaFase: function (est, idx) { return (est.fases[idx + 1] && est.fases[idx + 1].estrelas) || 0; },
  estrelasTotais: function (est) { var s = 0; for (var i = 0; i < DADOS.fases.length; i++) s += Salvar.estrelasDaFase(est, i); return s; },
  estrelasGastas: function (est) {
    var s = 0;
    for (var k = 0; k < DADOS.melhorias.length; k++) { var m = DADOS.melhorias[k], n = est.gastos[m.id] || 0; for (var j = 0; j < n; j++) s += m.custo[j]; }
    return s;
  },
  estrelasDisponiveis: function (est) { return Salvar.estrelasTotais(est) - Salvar.estrelasGastas(est); },
  comprar: function (est, id) {
    var m = DADOS.melhorias.find(function (x) { return x.id === id; });
    if (!m) return false;
    var n = est.gastos[id] || 0;
    if (n >= 3 || Salvar.estrelasDisponiveis(est) < m.custo[n]) return false;
    est.gastos[id] = n + 1; return true;
  },
  redistribuir: function (est) { for (var k in est.gastos) est.gastos[k] = 0; },
  registrarVitoria: function (est, idx, estrelas, dif) {
    var f = est.fases[idx + 1] || { estrelas: 0 };
    f.estrelas = Math.max(f.estrelas, estrelas); f.dif = dif; est.fases[idx + 1] = f;
  },
  faseDesbloqueada: function (est, idx) { return idx === 0 || Salvar.estrelasDaFase(est, idx - 1) > 0; },
  aliadosDisponiveis: function (est, idx) {
    var r = [];
    for (var id in DADOS.aliados) if (idx > DADOS.aliados[id].chefeFase && Salvar.estrelasDaFase(est, DADOS.aliados[id].chefeFase) > 0) r.push(id);
    return r;
  }
};
