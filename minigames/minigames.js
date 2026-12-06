let mgConfig = null;

let currentScreenshot = 0
let slideInterval = 8000;
let timerId = null;
let isAnimating = false;

init();

function mixColors(color1, color2, percent = 50, space = 'oklab') {
  const el = document.createElement('div');
  el.style.color = `color-mix(in ${space}, ${color1} ${percent}%, ${color2})`;
  document.body.appendChild(el);
  const result = getComputedStyle(el).color;
  el.remove();
  return result;
}

function addFeature(name, desc) {
  const feature = document.createElement("li");
  feature.className = "mg-feature";
  feature.textContent = "🛈 " + name;

  const tooltip = document.createElement("span");
  tooltip.className = "tooltip-box";
  tooltip.textContent = desc;

  feature.append(tooltip)

  return feature;
}

function getCurrentMinigame() {
  const curMinigame = new URLSearchParams(window.location.search).get('minigame');
  const mgList = mgConfig["entries"];
  if (!curMinigame) return null;

  if (mgList.some(item => item.id === curMinigame)) return curMinigame;

  return null;
}

function showSlide(index) {
  if (isAnimating) return;

  const minigame = getCurrentMinigame();
  const ss = mgConfig["entries"].find(item => item.id === minigame).screenshots;

  console.log(1,currentScreenshot);
  if (index >= ss.length) index = 0;
  if (index < 0) index = ss.length - 1;

  console.log(2,currentScreenshot);
  currentScreenshot = index;
  isAnimating = true;
  const id = ss[currentScreenshot];

  const box = document.getElementById("screenshot-box");
  const nextImg = box.querySelector(".screenshot.next");

  console.log(currentScreenshot, minigame, id);
  nextImg.src = `minigame_data/${minigame}/screenshots/${id}`;
  nextImg.onload = () => {
    nextImg.classList.add("visible");

    setTimeout(() => {
      nextImg.classList.remove("visible");
      isAnimating = false;
      loadScreenshot(minigame, id);
    }, 2000);
  };
}

function nextSlide() {
  console.log(currentScreenshot);
  currentScreenshot += 1;
  showSlide(currentScreenshot);
}

function startSlideshow() {
  stopSlideshow();
  timerId = setInterval(nextSlide, slideInterval);
}

function stopSlideshow() {
  clearInterval(timerId);
}

function loadScreenshot(minigame, id) {
  stopSlideshow();

  const screenshot = document.getElementById("screenshot");
  screenshot.src = `minigame_data/${minigame}/screenshots/${id}`;

  const ss = mgConfig["entries"].find(item => item.id === minigame).screenshots;

  if (ss.length > 1) {
    const box = document.getElementById("screenshot-box");
    startSlideshow();
    box.addEventListener("mouseenter", stopSlideshow);
    box.addEventListener("mouseleave", startSlideshow);
  }
}


function loadPage() {
  currentScreenshot = 0;
  const curMinigame = getCurrentMinigame();

  const mgList = mgConfig["entries"];
  const mgInfo = document.getElementById("mg-info");

  if (curMinigame != null) {
    mgList.forEach(item => {
      const button = document.getElementById("mg-list").querySelector(`[mg="${item.id}"]`);

      if (button.getAttribute("mg") === curMinigame) {
        button.classList.add('active');

        mgInfo.innerHTML = `<button class="back-button" id="back-button">« Назад</button></div><div class="mg-name">${item.name}</div>`
        
        
        document.getElementById("back-button").addEventListener('click', () => {
          const url = new URL(window.location.href);
          url.searchParams.delete("minigame");
          window.history.pushState({}, '', url);

          loadPage();
        });

        const featureList = document.createElement("div");
        featureList.classList.add("feature-list");
        featureList.style.setProperty("--inactive_color", item.inactive_color);
        featureList.style.setProperty("--active_color", item.active_color);
        featureList.style.setProperty("--mixed_color", mixColors(item.active_color, item.inactive_color));

        const mgDescBlock = document.createElement("div");
        mgDescBlock.classList.add("mg-desc-block");
        mgDescBlock.textContent = "Что за игра?";

        const description = document.createElement("p");
        description.textContent = item.description;

        if (item.screenshots.length > 0) {
          const box = document.createElement("div");
          box.classList.add("screenshot-box");
          box.setAttribute("id", "screenshot-box");

          box.innerHTML = `
            <img alt="" id="screenshot" class="screenshot">
            <img src="" alt="" class="screenshot next">
            <div class="screenshot-hover-zone"></div>
            <div class="screenshot-vignette">
              <div class="screenshot-list" id="screenshot-list"></div>
            </div>
          `;
          mgInfo.append(box);

          const screenshotList = document.getElementById("screenshot-list");
          let currentIndex = 0;

          item.screenshots.forEach(ss => {
            const screenshot = document.createElement("img");
            screenshot.className = "screenshot-mini";
            
            screenshot.src = `minigame_data/${curMinigame}/screenshots/${ss}`;
            screenshot.setAttribute("screenshot-name", ss)
            screenshot.setAttribute("index", currentIndex)
            screenshotList.append(screenshot);

            currentIndex ++;
        
            screenshot.addEventListener('click', () => {
              loadScreenshot(curMinigame, ss);
            });
          });

          loadScreenshot(curMinigame, screenshotList.getElementsByClassName("screenshot-mini")[0].getAttribute("screenshot-name"));
        } else {
          stopSlideshow();
        }

        mgInfo.append(featureList);
        mgInfo.append(mgDescBlock);
        mgInfo.append(description);

        let playerLimitText = `От 2`;
        if (item.player_limit > 0) playerLimitText += ` до ${item.player_limit}`
        
        if (item.features.includes('командный'))
          playerLimitText += ` команд/игроков`
        else
          playerLimitText += ` игроков`

        featureList.append(addFeature(playerLimitText, 'Диапазон команд/игроков, для которого предназначена мини-игра. В командном режиме (если включен) число игроков в команде не ограничивается.'));


        if (item.hasOwnProperty('maps')) {
          let mapCountText = `Доступно ${item.maps.count} ${item.maps.name}`;
          featureList.append(addFeature(mapCountText, 'Количество локаций, доступных для игры. Каждый раунд карта выбирается согласно режиму выбора: случайный, по порядку, одна карта, случайный с фильтром. Выбор карт доступен не для всех мини-игр.'));
        }


        item.features.forEach(ftID => {
          const ft = mgConfig.features[ftID];
          const feature = addFeature(ft.name, ft.desc);

          featureList.append(feature);
        });

        const animation = [
          {
            opacity: 0.25,
            transform: "translate(0, 40px)"
          },
          {
            opacity: 1
          },
        ];

        const timing = {
          duration: 300,
          iterations: 1,
        };
        
        mgInfo.animate(animation, timing);
      } else
        button.classList.remove('active');
    });
  } else {
    const mgCount = mgConfig['entries'].length;

    Array.from(document.getElementById("mg-list").children).forEach(button => {
      button.classList.remove('active')
    });

    mgInfo.innerHTML = `
      <div class="mg-name">Мини-игры</div>
      <div class="mg-desc-block">Запуск игры</div>
      <p>Для игры требуется версия игры <strong><ins>26.3</ins></strong></p>
      <div class="mg-desc-block">Об играх</div>
      <p>Добро пожаловать! На данной странице Вы сможете узнать подробнее о сборнике мини-игр от ShadowMan. Сборник мини-игр включает в себя коллекцию из ${mgCount} соревновательных мини-игр на ограниченной территории площадью 33x33 блока. Каждая из игр разделена на раунды, которые заканчиваются объявлением победителей. По завершении всех раундов объявляется общие результаты о победах.</p>
      <div class="mg-desc-block">Система уровней</div>
      <p>На сервере присутствует система уровней - за различные действия, победы, а также выполнение достижений игроки получают очки. Собрав достаточно очков, игроки повышают свой уровень.</p>
      <div class="mg-desc-block">О лобби</div>
      <p>Лобби сервера предоставляет игрокам самостоятельно настраивать любую из игр. Настройке поддаётся широкий набор параметров, таких как, например, число раундов в игре, включение командного режима, изменение параметров карт, фильтрация карт и мини-игр и много чего ещё. В лобби присутствует комната кастомизации, в которой игроки за полученный уровень могут приобретать различные персональные декоративные изменения.</p>
    `
  }
}

async function loadConfig() {
  const listContainer = document.getElementById("mg-list");

  try {
    const response = await fetch("minigame_data/minigames.json");
    
    if (!response.ok) {
      throw new Error(`Ошибка загрузки: ${response.status}`);
    }

    const itemsData = await response.json();
    const mgList = itemsData["entries"];

    mgList.forEach(item => {
      const button = document.createElement("button");
      button.className = "mg-list-item";
      button.textContent = item.name;
      
      button.style.setProperty("--icon", `url("minigame_data/${item.id}/icon.png")`);
      button.style.setProperty("--active_color", item.active_color);
      button.style.setProperty("--inactive_color", item.inactive_color);
      button.style.setProperty("--mixed_color", mixColors(item.active_color, item.inactive_color));
      button.setAttribute("mg", item.id)
      
      button.addEventListener('click', () => {
        const url = new URL(window.location.href);
        url.searchParams.set('minigame', item.id);
        window.history.pushState({}, '', url);

        loadPage();
      });
      
      listContainer.appendChild(button);
    });
    mgConfig = itemsData;

  } catch (error) {
    console.error("Ошибка:", error);
  }
}

async function init() {
  try {
    await loadConfig();
    loadPage();

    window.addEventListener('popstate', () => {
      loadPage();
    });

  } catch (error) {
    console.error('Не удалось загрузить JSON:', error);
  }
}
