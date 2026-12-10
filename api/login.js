const { criarSessao, cookie, igual, DURACAO, DURACAO_LONGA } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const { usuario = '', senha = '', manter = false } = req.body || {};
  const ok = igual(usuario, process.env.PAINEL_USER || 'admin') & igual(senha, process.env.PAINEL_PASS || 'admin');
  if (!ok) { await new Promise(r => setTimeout(r, 800)); return res.status(401).json({ erro: 'credenciais inválidas' }); }
  const dur = manter === true ? DURACAO_LONGA : DURACAO;
  res.setHeader('Set-Cookie', cookie(criarSessao(dur), dur));
  res.status(200).json({ ok: true });
};
