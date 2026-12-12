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
  const hours = Number(price.checked)*50 + Number(channel.checked)*90;
  document.querySelector("#month-check").textContent = "В месяц запуска доступно 100 000 ₽ и 60 ч. Нужно "+rub(spend)+" и "+hours+" ч."+
    (hours>60?" Пересмотрите загрузку и бюджет.":"");
  result.hidden = !(spend && excess <= 0 && hours<=60 && spend<=100000);
  if (review && !result.hidden) result.querySelector("a").focus();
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
let goalGap = null;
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
  goalGap = [270000,480000,700000][index];
  $("#target").textContent = title;
  $("#target").className = "good";
  $("#filled").textContent = "✓ Заполнено · 5 из 5 полей";
  $("#goal-heading").textContent = "С 1,2 млн ₽ до "+title;
  $("#gap").textContent = "Необходимый прирост за год — "+rub([270000,480000,700000][index])+".";
  if (!restoring) location.hash = "goals";
});
options(".verdicts", (_,title) => {
  verdict = title;
  $("#verdict").textContent = "Ваш выбор — «"+title+"». Журнал подтверждает интерес к услуге. Для вывода о вкладе нужны данные о цене и затратах.";
});
function showPlan() {
  const portfolio = price.checked && channel.checked ? "Превышен бюджет, пересмотрите выбор" :
    price.checked ? "Сравнить новую и обычную цену за 6 недель" :
    channel.checked ? "Привлечь 20 обращений через партнёра" : "Проекты пока не выбраны";
  const launch = price.checked && !channel.checked;
  const list = $("#summary");
  const next = $("#next-actions");
  next.replaceChildren();
  const lines = launch ? [
    "Ответственный · руководитель сервиса",
    "До 7 января сформировать контрольную группу и записать исходную конверсию.",
    "31 января проверить расходы и сравнить вклад на заказ у двух групп.",
    "1 апреля решить, расширять ли пилот. Остановить при росте очереди или потере 5 п. п. конверсии.",
    "Расчёт за 2027 год при базовом спросе · один месяц запуска, затем −30 000 ₽ и десять месяцев по 90 000 ₽. Прирост прибыли 870 000 ₽ без вычета разовых вложений.",
    goalGap===null ? "Выберите цель в профиле для расчёта разрыва." : "Осталось покрыть "+rub(Math.max(0,goalGap-870000))+".",
    "Значения прогнозные. Прежде чем расширять пилот, сверить результат с реальными заказами."
  ] : ["Вернитесь в портфель и сверьте месячные лимиты. Бюджет на запуск 100 000 ₽ и 60 часов команды. До согласования ресурса проект остаётся в черновике."];
  for (const text of lines) {
    const field = document.createElement("p");
    field.textContent = text;
    next.append(field);
  }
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
$("#save-plan").onclick = () => {
  const doc = document.implementation.createHTMLDocument("Мастерская «Маяк» · учебный план");
  doc.head.insertAdjacentHTML("afterbegin",'<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{max-width:760px;background:#f7f3eb;color:#26241f;margin:6vw auto;padding:20px;font:17px/1.5 Arial,sans-serif;overflow-wrap:anywhere}h2{font-size:36px;margin-top:8px}.fact{display:grid;grid-template-columns:1fr 2fr;gap:12px;padding:12px 0;border-bottom:1px solid #e6dbcc}span{color:#a44106}</style>');
  doc.documentElement.lang = "ru";
  const label = doc.createElement("span");
  label.textContent = "Атлас решений · 2027 · учебный черновик";
  doc.body.append(label,$("#plan h2").cloneNode(true),$("#summary").cloneNode(true),$("#next-actions").cloneNode(true));
  const file = new Blob(["<!doctype html>",doc.documentElement.outerHTML],{type:"text/html;charset=utf-8"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "atlas-plan.html";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
function remember() {
  const selected = group => [...document.querySelectorAll(group+" button")].findIndex(x=>x.getAttribute("aria-pressed")==="true");
  try { sessionStorage.setItem("atlas-demo",JSON.stringify({
    price:price.checked,channel:channel.checked,direction:selected(".directions"),target:selected(".targets"),decision:selected(".verdicts")
  })); } catch {}
}
function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem("atlas-demo"));
    if (!saved) return;
    const url = location.href;
    price.checked = saved.price===true; channel.checked = saved.channel===true;
    check();
    for (const [group,i] of [[".directions",saved.direction],[".targets",saved.target],[".verdicts",saved.decision]]) {
      if (Number.isInteger(i) && i>=0) document.querySelectorAll(group+" button")[i]?.click();
    }
    if (location.href!==url) history.replaceState(null,"",url);
  } catch {}
}
let restoring = true;
restore();
restoring = false;
document.addEventListener("click",remember);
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
