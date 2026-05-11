let appData = null;
let currentMode = '';
let specialIndex = 0;
let specialInterval;
let forcedMode = null;

// Fetch and parse data.json
async function loadAppData() {
  try {
    const response = await fetch('data.json');
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to load app data:', error);
    return null;
  }
}

function updateClock() {
    const now = new Date();
    const clockElement = document.getElementById('clock');

    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';

    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0' + minutes : minutes;

    clockElement.textContent = `${hours}:${minutes} ${ampm}`;
}

// Determine the current mode based on time
function getMode() {
    if (forcedMode) return forcedMode;

    const urlParams = new URLSearchParams(window.location.search);

    // Auto-cycle demo mode if ?demo=true is in the URL
    if (urlParams.has('demo')) {
        const seconds = new Date().getSeconds();
        if (seconds < 20) return 'normal';
        if (seconds < 40) return 'lunch';
        return 'late';
    }

    const hours = new Date().getHours();

    // Lunch Rush: 11am to 1:59pm (Before 2pm)
    if (hours >= 11 && hours < 14) {
        return 'lunch';
    }
    // Late Night: 9pm (21:00) to 4am
    else if (hours >= 21 || hours < 4) {
        return 'late';
    }
    // Normal: All other times
    else {
        return 'normal';
    }
}

function renderMenu(mode, data) {
    if (mode === currentMode) return; // Only re-render if mode changes
    currentMode = mode;

    document.body.className = mode;
    const container = document.getElementById('menu-container');
    const footerText = document.getElementById('footer-text');
    const indicator = document.getElementById('mode-indicator');

    const config = data.sections.menu_config;
    let titlePath = `${mode}_title`;
    let title = config[titlePath]?.value || '';

    let footerPath = `${mode}_footer`;
    let footer = config[footerPath]?.value || '';

    // Update indicator for debugging/clarity
    if (mode === 'lunch') indicator.textContent = 'LUNCH RUSH';
    else if (mode === 'late') indicator.textContent = 'LATE NIGHT';
    else indicator.textContent = '';

    const allItems = data.sections.menu_items?.value || [];
    const items = allItems.map((item, index) => ({ ...item, _idx: index })).filter(item => item.menu_type === mode);

    let html = `
        <div class="menu-section">
            <h2 data-bind-text="menu_config.${titlePath}">${title}</h2>
            ${items.map(item => `
                <div class="menu-item">
                    <div>
                        <span class="item-name" data-bind-text="menu_items.${item._idx}.name">${item.name}</span>
                        <span class="item-desc" data-bind-text="menu_items.${item._idx}.desc">${item.desc || ''}</span>
                    </div>
                    <span class="item-price" data-bind-currency="menu_items.${item._idx}.price">$${item.price.toFixed(2)}</span>
                </div>
            `).join('')}
        </div>
    `;

    const allSpecials = data.sections.specials?.value || [];
    const specials = allSpecials.map((special, index) => ({ ...special, _idx: index })).filter(s => s.menu_type === mode);

    if (specials.length > 0) {
        html += `
            <div class="specials-board" id="specials-board">
                <!-- Special content injected via JS -->
            </div>
        `;
    }

    container.innerHTML = html;

    footerText.setAttribute('data-bind-text', `menu_config.${footerPath}`);
    footerText.textContent = footer;

    // Handle specials rotation
    clearInterval(specialInterval);
    if (specials.length > 0) {
        specialIndex = 0;
        renderSpecial(specials[specialIndex]);

        if (specials.length > 1) {
            specialInterval = setInterval(() => {
                const board = document.getElementById('specials-board');
                if (board) {
                    board.style.opacity = 0; // Fade out

                    setTimeout(() => {
                        specialIndex = (specialIndex + 1) % specials.length;
                        renderSpecial(specials[specialIndex]);
                        board.style.opacity = 1; // Fade in
                    }, 500);
                }
            }, 8000); // Rotate specials every 8 seconds
        }
    }
}

function renderSpecial(special) {
    const board = document.getElementById('specials-board');
    if (!board) return;

    board.innerHTML = `
        <div class="special-price" data-bind-currency="specials.${special._idx}.price">$${special.price.toFixed(2)}</div>
        <img data-bind-src="specials.${special._idx}.image" src="${special.image}" alt="${special.name}" data-bind-attr="alt:specials.${special._idx}.name">
        <h3 data-bind-text="specials.${special._idx}.name">${special.name}</h3>
        <p data-bind-text="specials.${special._idx}.desc">${special.desc}</p>
    `;
    board.style.opacity = 1;
    board.style.transition = 'opacity 0.5s ease';
}

async function init() {
    appData = await loadAppData();
    if (!appData) return;

    // Apply color settings to CSS variables on root so they cascade down
    // The live runtime updates these variables, but we set them initially
    // so they are ready before revealing the app.
    const settings = appData.sections.app_settings;
    for (const [key, field] of Object.entries(settings)) {
        if (field.type === 'color') {
            const cssVarName = `--${key.replace(/_/g, '-')}`;
            document.documentElement.style.setProperty(cssVarName, field.value);
        }
    }

    // Apply static element bindings content
    // (these are bound via data-bind-text in index.html, we just need to populate them on load)
    const storefront = appData.sections.storefront;
    document.querySelector('[data-bind-text="storefront.store_name_part1"]').textContent = storefront.store_name_part1.value;
    document.querySelector('[data-bind-text="storefront.store_name_part2"]').textContent = storefront.store_name_part2.value;
    document.querySelector('[data-bind-text="storefront.established"]').textContent = storefront.established.value;

    updateClock();
    setInterval(updateClock, 1000); // Update clock every second

    renderMenu(getMode(), appData);
    setInterval(() => {
        const nextMode = getMode();
        if (nextMode !== currentMode) {
            renderMenu(nextMode, appData);
        }
    }, 5000); // Check mode every 5 seconds

    // All styles and content applied, reveal the app
    document.getElementById('app-container').classList.add('loaded');
}

// Add a keyboard listener to easily toggle modes manually for testing
document.addEventListener('keydown', (e) => {
    if (e.key === '1') {
        forcedMode = 'normal';
        renderMenu('normal', appData);
        document.getElementById('mode-indicator').textContent = 'FORCED: NORMAL';
    }
    if (e.key === '2') {
        forcedMode = 'lunch';
        renderMenu('lunch', appData);
        document.getElementById('mode-indicator').textContent = 'FORCED: LUNCH';
    }
    if (e.key === '3') {
        forcedMode = 'late';
        renderMenu('late', appData);
        document.getElementById('mode-indicator').textContent = 'FORCED: LATE';
    }
    if (e.key === '0') {
        forcedMode = null; // Resume auto
        renderMenu(getMode(), appData);
    }
});

window.onload = init;