const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function desde(iso) {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000));
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} h ${m % 60} min` : `${Math.floor(h / 24)} d`;
}

function render(d) {
  const por = d.portas || {}, hosts = Object.keys(por);
  $('#srvs').innerHTML = hosts.length ? hosts.map(h => {
    const l = por[h], fora = l.filter(p => p.estado === 'fora').length, est = fora ? (fora === l.length ? 'fora' : 'parcial') : 'ok';
    return `<article class="card un ${est}">
      <header><h3>${esc(h)}</h3><span class="tag ${est}">${fora ? `${fora} fora` : 'Tudo respondendo'}</span></header>
      <ul class="rows">${l.map(p => `<li><i class="dot ${p.estado}${p.estado === 'fora' ? ' glow' : ''}"></i>
        <span class="r-t"><b>${esc(p.nome)}</b><small>porta ${p.porta}</small></span>
        <span class="svc ${p.estado}">${p.estado === 'ok' ? (p.ms != null ? p.ms + ' ms' : 'ok') : 'sem resposta'}</span></li>`).join('')}</ul>
    </article>`;
  }).join('') : '<div class="card vazio">Ainda não há testes de porta nos dados recebidos.</div>';
  const idade = (Date.now() - new Date(d.gerado_em)) / 60000, p = $('#atualizado');
  p.textContent = idade < 1 ? 'atualizado agora' : `há ${desde(d.gerado_em)}`;
  p.className = 'pill' + (idade > 10 ? ' velho' : '');
  const av = $('#aviso'); av.hidden = idade <= 10;
  av.textContent = `Atenção: os dados têm ${Math.round(idade)} min. O envio da rede interna pode estar parado.`;
}

async function carregar() {
  try {
    let r = await fetch('/api/status', { cache: 'no-store' }).catch(() => ({ status: 404 }));
    if (r.status === 401) return location.replace('index.html');
    if (r.status === 404 || r.status === 501) {
      if (!Auth.demo()) return location.replace('index.html');
      r = await fetch('data/status.json?t=' + Date.now(), { cache: 'no-store' });
    }
    if (r.status === 204) throw new Error('ainda sem dados');
    if (!r.ok) throw new Error(r.status);
    render(await r.json());
  } catch (e) {
    const av = $('#aviso'); av.hidden = false; av.textContent = 'Não foi possível carregar os dados.';
  }
}
$('#sair').addEventListener('click', Auth.sair);
carregar();
setInterval(carregar, 60000);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
