const btnGerar = document.getElementById('btnGerar');
const resultadoEl = document.getElementById('resultado');
const alertaEl = document.getElementById('alerta');
const listaDiasEl = document.getElementById('listaDias');

const STORAGE_KEY = 'ultimo_ajuste_treino';

// Carrega o último ajuste salvo ao abrir o app
const salvo = localStorage.getItem(STORAGE_KEY);
if (salvo) renderizar(JSON.parse(salvo));

btnGerar.addEventListener('click', async () => {
  const resumoSemana = document.getElementById('resumo').value.trim();
  const focoProximo = document.getElementById('foco').value.trim();
  if (!resumoSemana) return alert('Escreva pelo menos um resumo rápido da semana.');

  btnGerar.disabled = true;
  btnGerar.textContent = 'Ajustando...';

  try {
    const res = await fetch('/api/ajustar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resumoSemana, focoProximo })
    });
    const data = await res.json();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    renderizar(data);
  } catch (err) {
    alert('Erro ao gerar ajuste. Verifique a API e tente novamente.');
  } finally {
    btnGerar.disabled = false;
    btnGerar.textContent = 'Gerar Ajuste da Semana';
  }
});

function renderizar(data) {
  if (!data?.dias) return;
  resultadoEl.classList.remove('hidden');
  alertaEl.textContent = `Recuperação: ${data.alerta_recuperacao || 'Seguir planejamento.'}`;

  listaDiasEl.innerHTML = data.dias.map(d => `
    <article class="dia-card">
      <div class="dia-topo">
        <strong>${d.dia}</strong>
        <span class="badge">${d.modalidade}</span>
      </div>
      <h3>${d.foco} • ${d.duracao_min} min</h3>
      <p>${d.treino}</p>
      <small>Motivo: ${d.motivo}</small>
    </article>
  `).join('');
}