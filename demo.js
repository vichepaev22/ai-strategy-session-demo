const editions = {
  editorial: ["Один заказ, больше вклада", "Сначала проверяем новую цену на малой выборке. Команда сохраняет резерв для сезонного спроса.", ["Точка А|1 400 ₽ за заказ","Точка Б|1 800 ₽ за заказ","Контроль|Через 6 недель"]],
  atlas: ["Показатели и предпосылки", "Вклад на заказ — цена минус переменные затраты. Отдельно проверяем загрузку и конверсию.", ["База|1 400 ₽","Цель|1 800 ₽","Разрыв|+28,6 %"]],
  story: ["От пилота до решения", "Контрольные точки привязаны к проверке спроса и к недельной мощности мастерской.", ["Неделя 1|Подготовка","Недели 2–5|Пилот цены","Неделя 6|Стоп или масштаб"]]
};
const spread = document.querySelector("#spread");
function render(mode) {
  const [title, intro, metrics] = editions[mode];
  spread.className = "spread " + mode;
  spread.innerHTML = "<div><h3>" + title + "</h3><p>" + intro + "</p></div><dl>" + metrics.map(row => {
    const [label, value] = row.split("|");
    return "<div><dt>" + label + "</dt><dd>" + value + "</dd></div>";
  }).join("") + "</dl>";
  document.querySelectorAll("[data-mode]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.mode === mode)));
}
document.querySelectorAll("[data-mode]").forEach(button => button.addEventListener("click", () => render(button.dataset.mode)));
const price = document.querySelector("#price");
const channel = document.querySelector("#channel");
const status = document.querySelector("#status");
const result = document.querySelector("#approved");
const rub = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";
function check(review = false) {
  const spend = Number(price.checked) * 60000 + Number(channel.checked) * 120000;
  const excess = spend - 150000;
  status.classList.toggle("invalid", excess > 0);
  status.textContent = excess > 0 ? "Перерасход " + rub(excess) + ". Измените состав портфеля." : (spend ? "На проекты " + rub(spend) + " · резерв " + rub(-excess) : "Выберите хотя бы одну гипотезу.");
  result.hidden = !(review && spend && excess <= 0);
}
[price, channel].forEach(input => input.addEventListener("change", () => check()));
document.querySelector("#review").addEventListener("click", () => check(true));
render("editorial");
check();
