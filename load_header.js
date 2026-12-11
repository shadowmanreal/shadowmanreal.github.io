fetch('/header.html')
    .then(response => {
        if (!response.ok) throw new Error('Не удалось загрузить файл');
        return response.text();
    })
    .then(html => {
        const names = {
            minigames: "Shadowman Minigame Pack",
            eftm: "Escape from the Maniac"
        }

        const placeholder = document.getElementById('header-placeholder');
        placeholder.innerHTML = html;
        const header = document.getElementById("header");

        const page = placeholder.getAttribute("data");
        let name = "Список игр";
        if (page in names) name = names[page];

        header.innerHTML = `
            <div class="credits">${name}</div>
            <span class="game-tooltip" fill="currentColor">
                <a href="/">На главную</a>
                <a href="/minigames/">Сборник мини-игр</a>
                <a href="/eftm/">Побег от маньяка</a>
            </span>
        `;
    
        const credits = document.getElementsByClassName("credits")[0];
        credits.addEventListener('click', (e) => {
            e.stopPropagation();
            credits.classList.add("active")
        });
        document.addEventListener('click', () => {
            credits.classList.remove("active")
        });
    }).catch(error => console.error('Ошибка:', error));