const menuData = {
    normal: {
        title: "All-Day Menu",
        items: [
            { name: "Classic Smash", desc: "Single beef patty, American cheese, house sauce", price: "6.99" },
            { name: "Double Trouble", desc: "Two beef patties, double cheese, bacon", price: "9.49" },
            { name: "Crispy Chicken", desc: "Fried chicken breast, pickles, mayo", price: "8.49" },
            { name: "Veggie Delight", desc: "Black bean patty, avocado, fresh greens", price: "8.99" },
            { name: "Loaded Fries", desc: "Cheese sauce, bacon bits, jalapeños", price: "5.49" },
            { name: "Onion Rings", desc: "Thick cut, beer battered", price: "4.49" },
            { name: "Classic Shake", desc: "Vanilla, Chocolate, or Strawberry", price: "4.99" }
        ],
        specials: [
            {
                name: "Tuesdays: Taco Burger",
                img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
                price: "7.99",
                desc: "Beef patty with taco seasoning, pepper jack, salsa"
            },
            {
                name: "Bacon Lovers",
                img: "https://images.unsplash.com/photo-1594212691516-0499b990f113?auto=format&fit=crop&w=800&q=80",
                price: "8.99",
                desc: "Extra bacon, bacon jam, smoked gouda"
            }
        ],
        footerText: "Ask about our seasonal milkshakes! • Open till 2AM daily"
    },
    lunch: {
        title: "Lunch Combos (11am - 2pm)",
        items: [
            { name: "Combo 1: The Classic", desc: "Classic Smash + Fries + Fountain Drink", price: "10.99" },
            { name: "Combo 2: Double Up", desc: "Double Trouble + Onion Rings + Shake", price: "15.99" },
            { name: "Combo 3: Chicken Run", desc: "Crispy Chicken + Sweet Potato Fries + Drink", price: "12.99" },
            { name: "Combo 4: Green Machine", desc: "Veggie Delight + Side Salad + Water", price: "11.99" },
            { name: "Express Slider Box", desc: "2 Beef sliders, small fries", price: "8.99" }
        ],
        specials: [
            {
                name: "Lunch Boss Combo",
                img: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
                price: "14.99",
                desc: "Any Premium Burger + Loaded Fries + Large Drink"
            },
            {
                name: "Chicken & Shake",
                img: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80",
                price: "11.99",
                desc: "Crispy Chicken Sandwich + Any Classic Shake"
            }
        ],
        footerText: "Lunch Rush! Fast, Fresh, and Combo-ed for you."
    },
    late: {
        title: "Late Night Bites (After 9pm)",
        items: [
            { name: "Midnight Smash", desc: "Single beef patty, American cheese", price: "5.99" },
            { name: "Late Night Chicken", desc: "Spicy fried chicken sandwich", price: "7.49" },
            { name: "Basket of Fries", desc: "Hot and crispy shoestring fries", price: "3.99" },
            { name: "Cheese Curds", desc: "Fried to perfection, side of ranch", price: "5.99" },
            { name: "Midnight Snack Box", desc: "Mini burger, small fries, drink", price: "8.99" }
        ],
        specials: [],
        footerText: "Late Night Menu - Serving till 2 AM"
    }
};

let currentMode = '';
let specialIndex = 0;
let specialInterval;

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
    // Normal: All other times (4am to 11am, 2pm to 9pm)
    else {
        return 'normal';
    }
}

function renderMenu(mode) {
    if (mode === currentMode) return; // Only re-render if mode changes
    currentMode = mode;

    document.body.className = mode;
    const container = document.getElementById('menu-container');
    const footerText = document.getElementById('footer-text');
    const indicator = document.getElementById('mode-indicator');

    const data = menuData[mode];

    // Update indicator for debugging/clarity
    if (mode === 'lunch') indicator.textContent = 'LUNCH RUSH';
    else if (mode === 'late') indicator.textContent = 'LATE NIGHT';
    else indicator.textContent = '';

    let html = `
        <div class="menu-section">
            <h2>${data.title}</h2>
            ${data.items.map(item => `
                <div class="menu-item">
                    <div>
                        <span class="item-name">${item.name}</span>
                        <span class="item-desc">${item.desc}</span>
                    </div>
                    <span class="item-price">$${item.price}</span>
                </div>
            `).join('')}
        </div>
    `;

    if (data.specials && data.specials.length > 0) {
        html += `
            <div class="specials-board" id="specials-board">
                <!-- Special content injected via JS -->
            </div>
        `;
    }

    container.innerHTML = html;
    footerText.textContent = data.footerText;

    // Handle specials rotation
    clearInterval(specialInterval);
    if (data.specials && data.specials.length > 0) {
        specialIndex = 0;
        renderSpecial(data.specials[specialIndex]);

        if (data.specials.length > 1) {
            specialInterval = setInterval(() => {
                const board = document.getElementById('specials-board');
                if (board) {
                    board.style.opacity = 0; // Fade out

                    setTimeout(() => {
                        specialIndex = (specialIndex + 1) % data.specials.length;
                        renderSpecial(data.specials[specialIndex]);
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
        <div class="special-price">$${special.price}</div>
        <img src="${special.img}" alt="${special.name}">
        <h3>${special.name}</h3>
        <p>${special.desc}</p>
    `;
    board.style.opacity = 1;
    board.style.transition = 'opacity 0.5s ease';
}

function init() {
    updateClock();
    setInterval(updateClock, 1000); // Update clock every second

    renderMenu(getMode());
    setInterval(() => {
        renderMenu(getMode());
    }, 5000); // Check mode every 5 seconds
}

// Add a keyboard listener to easily toggle modes manually for testing
document.addEventListener('keydown', (e) => {
    if (e.key === '1') {
        renderMenu('normal');
        document.getElementById('mode-indicator').textContent = 'FORCED: NORMAL';
    }
    if (e.key === '2') {
        renderMenu('lunch');
        document.getElementById('mode-indicator').textContent = 'FORCED: LUNCH';
    }
    if (e.key === '3') {
        renderMenu('late');
        document.getElementById('mode-indicator').textContent = 'FORCED: LATE';
    }
});

window.onload = init;