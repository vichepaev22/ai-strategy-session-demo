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
const budgetStatus = document.querySelector("#status");
const result = document.querySelector("#approved");
const rub = value => new Intl.NumberFormat("ru-RU").format(value) + " ₽";
function check(review = false) {
  const spend = Number(price.checked) * 60000 + Number(channel.checked) * 120000;
  const excess = spend - 150000;
  budgetStatus.classList.toggle("invalid", excess > 0);
  budgetStatus.textContent = excess > 0 ? "Перерасход " + rub(excess) + ". Измените состав портфеля." : (spend ? "На проекты " + rub(spend) + " · резерв " + rub(-excess) : "Выберите хотя бы одну гипотезу.");
  result.hidden = !(review && spend && excess <= 0);
}
[price, channel].forEach(input => input.addEventListener("change", () => check()));
document.querySelector("#review").addEventListener("click", () => check(true));
render("editorial");
check();
const pages = ["work","goals","jev","decision","plan"];
const titles = ["Рабочий кабинет","Цели на год","Проверка гипотезы","Портфель решений","План действий"];
const focusNotes = [
  "Проверьте, как новый тариф повлияет на прибыль.",
  "Увеличьте вклад с заказа при той же загрузке команды.",
  "Сохраните резерв для пикового спроса и срочных выездов."
];
const $ = selector => document.querySelector(selector);
let chosenGoal = null;
let verdict = "";
const menu = $("#menu");
menu.onclick = () => menu.setAttribute("aria-expanded",String(menu.getAttribute("aria-expanded") !== "true"));
function options(group, select) {
  const buttons = [...document.querySelectorAll(group+" button")];
  buttons.forEach((item,index) => item.onclick = () => {
    buttons.forEach(other => other.setAttribute("aria-pressed",String(other === item)));
    select(index,item.textContent);
  });
}
options(".directions", index => {
  $("#focus-copy").textContent = focusNotes[index];
  $("#goal-copy").textContent = focusNotes[index];
});
$("#goal-copy").textContent = focusNotes[0];
options(".targets", (index,title) => {
  chosenGoal = title;
  $("#target").textContent = title;
  $("#target").className = "good";
  $("#filled").textContent = "✓ Заполнено · 5 из 5 полей";
  $("#goal-heading").textContent = "С 1,2 млн ₽ до "+title;
  $("#gap").textContent = "Необходимый прирост за год — "+rub([270000,480000,700000][index])+".";
  location.hash = "goals";
});
options(".verdicts", (_,title) => {
  verdict = title;
  $("#verdict").textContent = "Ваш выбор — «"+title+"». Журнал подтверждает интерес к услуге. Для вывода о вкладе нужны данные о цене и затратах.";
});
function showPlan() {
  const portfolio = price.checked && channel.checked ? "Превышен бюджет, пересмотрите выбор" :
    price.checked ? "Сравнить новую и обычную цену за 6 недель" :
    channel.checked ? "Привлечь 20 обращений через партнёра" : "Проекты пока не выбраны";
  const list = $("#summary");
  list.replaceChildren();
  for (const [label,text] of [["Направление",$(".directions [aria-pressed=true]").textContent],
    ["Цель по прибыли",chosenGoal || "Выберите цель в профиле"],["Оценка источника",verdict || "Ожидает решения"],
    ["Действие",portfolio],["Бюджет",budgetStatus.textContent]]) {
    const row = document.createElement("div");
    row.className = "fact";
    for (const [tag,value] of [["span",label],["b",text]]) {
      const item = document.createElement(tag);
      item.textContent = value;
      row.append(item);
    }
    list.append(row);
  }
}
function route() {
  const hash = location.hash.slice(1);
  const page = pages.includes(hash) ? hash : "home";
  const index = pages.indexOf(page);
  menu.setAttribute("aria-expanded","false");
  $("#home").hidden = index >= 0;
  $("#walkthrough").hidden = index < 0;
  $(".layouts").hidden = index >= 0;
  for (const key of pages) $("#"+key).hidden = key !== page;
  if (index < 0) {
    $(".layouts").before($("#decision"));
    $("#decision").hidden = false;
  } else {
    $("#walkthrough .bottom").before($("#decision"));
    $("#stage").textContent = "0"+(index+1)+" / 05 · "+document.querySelectorAll(".side a")[index].textContent.split(" · ")[1];
    $("#page-title").textContent = titles[index];
    $("#meter-label").textContent = "Шаг "+(index+1)+" из 5";
    $("progress").value = index+1;
    if (page === "goals" && !chosenGoal) {
      $("#goal-heading").textContent = "Базовая прибыль — 1,2 млн ₽";
      $("#gap").textContent = "В профиле можно выбрать один из трёх ориентиров на год.";
    }
    if (page === "plan") showPlan();
    adjustTitle();
    $("#page-title").focus({preventScroll:true});
  }
  document.querySelectorAll("nav a,.bottom a").forEach(a => {
    if (a.hash === "#"+page) a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  window.scrollTo(0,0);
}
function adjustTitle() {
  if (location.hash === "#work") $("#page-title").textContent = innerWidth <= 850 ? "Профиль компании" : titles[0];
}
window.addEventListener("resize",adjustTitle);
window.addEventListener("hashchange",route);
$("#nav").addEventListener("click",()=>menu.setAttribute("aria-expanded","false"));
route();
