const basket = document.querySelector('.calculator');
const tabs = document.createElement('nav');
tabs.className = 'calculator-tabs';
tabs.setAttribute('aria-label', 'Варианты расчёта');
tabs.innerHTML = '<button type="button" aria-pressed="true">Простой пересчёт</button><button type="button" aria-pressed="false">С учётом доли в гранте</button>';
basket.before(tabs);

const grant = document.createElement('section');
grant.className = 'calculator';
grant.hidden = true;
grant.innerHTML = `
  <div class="heading"><h2>Расчёт по долям корзины</h2></div>
  <p>По примеру программы «Дагестан» из таблицы. Доли и пропорции расчёта взяты из этого примера.</p>
  <div class="grant-inputs">
    <label>План закупки, ₽ <input id="grant-plan" type="number" min="0" step="1" value="1200000"></label>
    <label>План закупки, баллы <input id="grant-points" type="number" min="0" step="1" value="400"></label>
  </div>
  <p>1 балл = 3 000 ₽. План в баллах округляется до ближайшего целого.</p>
  <div class="grant-table"><table>
    <thead><tr><th>Категория</th><th>Доля</th><th>Закупка после увеличения, ₽</th><th>Упаковки</th><th>Баллы</th></tr></thead>
    <tbody></tbody>
  </table></div>
  <aside aria-live="polite"></aside>
  <p>Итоги рассчитаны из итоговой строки примера. Сумма округлённых значений в таблице может отличаться. Для Amber Key в примере начисляется 0 баллов.</p>
`;
basket.after(grant);
const example = [
  ['PLA', 36.6, 531884, 32.72, 130.88],
  ['Repart 4–7', 12.6, 183409, 49.77, 99.55],
  ['PG', 8.8, 128386, 17.7, 35.38],
  ['Amber Key', 15.1, 220089, 29.48, 0],
  ['PLA XL', 12.6, 183409, 7.49, 59.88],
  ['Supreme', 10.1, 146727, 18.7, 56.09],
  ['G', 2.5, 36682, 4.47, 13.42],
  ['DSA', 1.3, 18341, 1.26, 5.04],
  ['BTC', 0.3, 4585, 2.22, 1.10],
];
const plan = grant.querySelector('#grant-plan');
const planPoints = grant.querySelector('#grant-points');
const rublesPerPoint = 3000;
const format = (n, digits = 2) => n.toLocaleString('ru-RU', { maximumFractionDigits: digits });
function renderGrant() {
  const amount = Math.max(0, plan.valueAsNumber || 0);
  const factor = amount / 1200000;
  grant.querySelector('tbody').innerHTML = example.map(([name, share, cost, packs, points]) =>
    `<tr><th scope="row">${name}</th><td>${format(share)}%</td><td>${format(cost * factor, 0)}</td><td>${format(packs * factor)}</td><td>${format(points * factor)}</td></tr>`).join('');
  grant.querySelector('aside').innerHTML = `<span>ПО КОРЗИНЕ</span><strong>${format(401.35 * factor)} балла</strong><p>Закупка после увеличения: ${format(1453510 * factor, 0)} ₽</p><p>Цель по баллам: ${format(Math.round(amount / rublesPerPoint))} · Упаковки: ${format(163.81 * factor)}</p>`;
}
plan.addEventListener('input', () => {
  planPoints.value = plan.value === '' ? '' : Math.round(Math.max(0, plan.valueAsNumber || 0) / rublesPerPoint);
  renderGrant();
});
planPoints.addEventListener('input', () => {
  const rounded = Math.round(Math.max(0, planPoints.valueAsNumber || 0));
  plan.value = planPoints.value === '' ? '' : rounded * rublesPerPoint;
  renderGrant();
});
planPoints.addEventListener('change', () => {
  if (planPoints.value !== '') planPoints.value = Math.round(Math.max(0, planPoints.valueAsNumber || 0));
});
renderGrant();
const [simpleButton, grantButton] = tabs.querySelectorAll('button');
for (const button of [simpleButton, grantButton]) {
  button.addEventListener('click', () => {
    const showGrant = button === grantButton;
    basket.hidden = showGrant;
    grant.hidden = !showGrant;
    simpleButton.setAttribute('aria-pressed', String(!showGrant));
    grantButton.setAttribute('aria-pressed', String(showGrant));
  });
}
