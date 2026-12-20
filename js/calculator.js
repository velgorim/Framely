/* =========================================
   1. OVLÁDÁNÍ KALKULAČKY
========================================= */

const calculatorForm = document.querySelector("#calculator-form");

if (calculatorForm) {

    const device = document.querySelector("#device");

    const cpuInput = document.querySelector("#cpu");
    const gpuInput = document.querySelector("#gpu");

    const cpuList = document.querySelector("#cpu-list");
    const gpuList = document.querySelector("#gpu-list");
    const gameList = document.querySelector("#game-list");

    const status = document.querySelector("#calculator-status");


    // =====================================
    // 2. VYPLNĚNÍ SEZNAMŮ Z DATABÁZE
    // =====================================

    const autocompleteStates = new WeakMap();

    function fillDataList(list, data) {

        if (!autocompleteStates.has(list)) {

            const input = list.previousElementSibling;
            const field = list.parentElement;

            let items = [];
            let activeIndex = -1;

            input.setAttribute("role", "combobox");
            input.setAttribute("aria-autocomplete", "list");
            input.setAttribute("aria-controls", list.id);
            input.setAttribute("aria-expanded", "false");

            list.setAttribute("role", "listbox");


            // Zavření nabídky
            function closeList() {

                list.hidden = true;
                activeIndex = -1;

                input.setAttribute("aria-expanded", "false");
                input.removeAttribute("aria-activedescendant");

            }


            // Výběr položky
            function selectItem(item) {

                input.value = item;
                input.focus();

                closeList();

            }


            // Vyhledávání podle napsaného textu
            function renderList() {

                const query = input.value.toLowerCase().trim();

                const filtered = items.filter(function (item) {

                    return query.split(/\s+/).every(function (word) {
                        return item.toLowerCase().includes(word);
                    });

                });

                list.replaceChildren();
                activeIndex = -1;

                input.removeAttribute("aria-activedescendant");


                // Zobrazení výsledků
                filtered.forEach(function (item, index) {

                    const option = document.createElement("button");

                    option.type = "button";
                    option.className = "autocomplete-option";
                    option.textContent = item;
                    option.id = list.id + "-option-" + index;
                    option.tabIndex = -1;

                    option.setAttribute("role", "option");
                    option.setAttribute("aria-selected", "false");

                    option.addEventListener("mousedown", function (event) {
                        event.preventDefault();
                    });

                    option.addEventListener("click", function () {
                        selectItem(item);
                    });

                    list.appendChild(option);

                });


                // Pokud nebyla nalezena žádná shoda
                if (filtered.length === 0) {

                    const empty = document.createElement("div");

                    empty.className = "autocomplete-empty";
                    empty.textContent = "Žádné odpovídající výsledky.";

                    list.appendChild(empty);

                }

                list.scrollTop = 0;
                list.hidden = false;

                input.setAttribute("aria-expanded", "true");

            }


            // Vyhledávání během psaní
            input.addEventListener("input", renderList);
            input.addEventListener("focus", renderList);
            input.addEventListener("click", renderList);


            // Ovládání klávesnicí
            input.addEventListener("keydown", function (event) {

                if (event.key === "Escape" || event.key === "Tab") {

                    closeList();
                    return;

                }

                if (
                    list.hidden &&
                    (event.key === "ArrowDown" || event.key === "ArrowUp")
                ) {
                    renderList();
                }

                if (list.hidden) return;

                const options = list.querySelectorAll(".autocomplete-option");

                if (!options.length) return;

                if (event.key === "ArrowDown") {

                    event.preventDefault();

                    activeIndex = (activeIndex + 1) % options.length;

                } else if (event.key === "ArrowUp") {

                    event.preventDefault();

                    activeIndex = activeIndex <= 0
                        ? options.length - 1
                        : activeIndex - 1;

                } else if (event.key === "Enter" && activeIndex >= 0) {

                    event.preventDefault();

                    options[activeIndex].click();
                    return;

                } else {
                    return;
                }

                options.forEach(function (option, index) {

                    const active = index === activeIndex;

                    option.classList.toggle("active", active);
                    option.setAttribute("aria-selected", String(active));

                });

                input.setAttribute(
                    "aria-activedescendant",
                    options[activeIndex].id
                );

                options[activeIndex].scrollIntoView({
                    block: "nearest"
                });

            });


            // Zavření při kliknutí mimo nabídku
            document.addEventListener("pointerdown", function (event) {

                if (!field.contains(event.target)) {
                    closeList();
                }

            });

            document.addEventListener("focusin", function (event) {

                if (!field.contains(event.target)) {
                    closeList();
                }

            });


            // Aktualizace dat při změně typu počítače
            autocompleteStates.set(list, function (newData) {

                items = newData;
                closeList();

            });

        }

        autocompleteStates.get(list)(data);

    }


    // =====================================
    // 3. DESKTOP / NOTEBOOK
    // =====================================

    function updateHardware() {

        if (device.value === "laptop") {

            fillDataList(cpuList, calculatorData.laptopCPU);
            fillDataList(gpuList, calculatorData.laptopGPU);

        } else {

            fillDataList(cpuList, calculatorData.desktopCPU);
            fillDataList(gpuList, calculatorData.desktopGPU);

        }

    }


    // Změna typu počítače
    device.addEventListener("change", function () {

        cpuInput.value = "";
        gpuInput.value = "";

        updateHardware();

    });


    // První načtení databáze
    updateHardware();

    fillDataList(gameList, calculatorData.games);


    // =====================================
    // 4. ZPRACOVÁNÍ FORMULÁŘE
    // =====================================

    calculatorForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const configuration = {

            device: device.value,
            cpu: cpuInput.value.trim(),
            gpu: gpuInput.value.trim(),

            ram: document.querySelector("#ram").value,
            vram: document.querySelector("#vram").value,

            game: document.querySelector("#game").value.trim(),
            resolution: document.querySelector("#resolution").value,
            quality: document.querySelector("#quality").value

        };

        // Výpis konfigurace do konzole
        console.log("Konfigurace Framely:", configuration);

        // Databáze naměřeného výkonu zatím není připojena
        status.textContent =
            "Konfigurace byla přijata. Databáze naměřeného výkonu zatím není připojena.";

        document.querySelector("#average-fps").textContent = "—";
        document.querySelector("#low-fps").textContent = "—";

    });

}