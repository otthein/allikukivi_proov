'use strict';

const root = document.documentElement;
const english = root.lang === 'en';
const route = root.dataset.route;
const translate = (et, en) => english ? en : et;
const prefix = '../'.repeat(route.split('/').filter(Boolean).length);
const local = (path) => prefix + path + '/';
const languagePath = translate('', 'en/');
const currency = new Intl.NumberFormat(english ? 'en-IE' : 'et-EE', { style: 'currency', currency: 'EUR' });
const cartKey = 'allikukivi-test-cart-v1';

function create(tag, label, options = {}) {
    const node = document.createElement(tag);
    if (label) node.textContent = label;
    Object.assign(node, options);
    return node;
}

function readCart() {
    try {
        const savedCart = JSON.parse(localStorage.getItem(cartKey));
        if (!Array.isArray(savedCart)) return [];
        return savedCart.filter((item) => item?.slug && item.slug !== 'allikukivi-roheliseostra-vahuvein');
    } catch {
        return [];
    }
}

let cart = readCart();

function updateBadge() {
    const cartIcon = document.querySelector('.nav-icons a');
    if (!cartIcon) return;
    let badge = cartIcon.querySelector('.test-cart-count');
    if (!badge) {
        badge = create('span', '', { className: 'test-cart-count' });
        cartIcon.append(badge);
    }
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    badge.textContent = count;
    badge.hidden = count === 0;
    cartIcon.setAttribute('aria-label', translate('Ostukorv', 'Cart') + (count ? ' (' + count + ')' : ''));
}

function saveCart() {
    try {
        localStorage.setItem(cartKey, JSON.stringify(cart));
    } catch {
        // The current page retains the cart when browser storage is disabled.
    }
    updateBadge();
}

function priceOf(element) {
    return Number(element.textContent.replace(/[^\d,]/g, '').replace(',', '.'));
}

function productDetails(button) {
    const card = button.closest('.product-card');
    const info = button.closest('.product-info');
    const name = card ? card.querySelector('h3 a') : info.querySelector('h1');
    const price = (card || info).querySelector('.product-card__price, .product-price');
    const slug = card ? new URL(name.href).pathname.split('/').filter(Boolean).at(-1) : button.dataset.slug;
    return { slug, name: name.textContent.trim(), price: priceOf(price) };
}

function quantity(input) {
    return Math.min(Number(input.max), Math.max(1, Math.trunc(Number(input.value)) || 1));
}

for (const picker of document.querySelectorAll('.qty-picker')) {
    const input = picker.querySelector('input');
    const [less, more] = picker.querySelectorAll('button');
    if (!input || !more) continue;
    const setQuantity = (value) => {
        input.value = value;
        less.disabled = value <= Number(input.min);
        more.disabled = value >= Number(input.max);
    };
    less.addEventListener('click', () => setQuantity(Math.max(1, quantity(input) - 1)));
    more.addEventListener('click', () => setQuantity(Math.min(Number(input.max), quantity(input) + 1)));
    input.addEventListener('change', () => setQuantity(quantity(input)));
}

for (const button of document.querySelectorAll('.product-card__cta button, button[data-add-to-cart]')) {
    const originalLabel = button.innerHTML;
    let feedbackTimer;
    button.addEventListener('click', () => {
        const product = productDetails(button);
        const input = button.parentElement.querySelector('.qty-picker input');
        const units = input ? quantity(input) : 1;
        const matching = cart.find((item) => item.slug === product.slug);
        if (matching) matching.quantity += units;
        else cart.push({ ...product, quantity: units });
        saveCart();
        clearTimeout(feedbackTimer);
        button.textContent = translate('Lisatud ostukorvi', 'Added to cart');
        feedbackTimer = setTimeout(() => { button.innerHTML = originalLabel; }, 1300);
    });
}

const sort = document.querySelector('.select-sort');
if (sort) {
    const filterGroups = [...document.querySelectorAll('.filter-aside ul')];
    const cards = [...document.querySelectorAll('.shop-layout .product-card')];
    const grid = cards[0].parentElement;
    const count = document.querySelector('.shop-toolbar strong');
    const categoryNames = translate(
        ['', 'Marjavein', 'Puuviljavein', 'Vahuvein', 'Kanged ja liköörid', 'Komplekt'],
        ['', 'Berry wine', 'Fruit wine', 'Sparkling wine', 'Spirits and liqueurs', 'Gift set']
    );
    const flavors = [null, /vaarika/, /mustsostra|marjavein|joulupakk/, /roheliseostra/, /aroonia/, /maasika/, /rabarberi/, /pihlaka/, /siider-ouna/];
    const filters = [0, 0, 0];
    const entries = cards.map((card) => ({
        card,
        category: card.querySelector('.product-card__cat').textContent.trim(),
        ...productDetails(card.querySelector('button')),
    }));
    const empty = create('p', translate('Selle valikuga tooteid ei leitud.', 'No products match these filters.'), { className: 'test-notice' });
    grid.after(empty);

    function updateShop() {
        const [category, flavor, band] = filters;
        const filtered = entries.filter(({ category: actual, slug, price }) => {
            const categoryMatches = !category || actual === categoryNames[category];
            const flavorMatches = !flavor || flavors[flavor].test(slug);
            const priceMatches = !band || (band === 1 && price <= 20) ||
                (band === 2 && price >= 20 && price <= 35) || (band === 3 && price > 35);
            return categoryMatches && flavorMatches && priceMatches;
        });
        if (sort.value === 'price-asc') filtered.sort((a, b) => a.price - b.price);
        if (sort.value === 'price-desc') filtered.sort((a, b) => b.price - a.price);
        grid.replaceChildren(...filtered.map(({ card }) => card));
        count.textContent = String(filtered.length);
        empty.hidden = filtered.length !== 0;
    }

    filterGroups.forEach((group, groupIndex) => {
        const choices = [...group.children];
        choices.forEach((choice, option) => {
            choice.setAttribute('aria-pressed', String(option === 0));
            choice.addEventListener('click', () => {
                filters[groupIndex] = option;
                choices.forEach((candidate, index) => {
                    candidate.classList.toggle('active', index === option);
                    candidate.setAttribute('aria-pressed', String(index === option));
                });
                updateShop();
            });
            choice.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    choice.click();
                }
            });
        });
    });
    sort.addEventListener('change', updateShop);
    updateShop();
}

const mobileToggle = document.querySelector('.mobile-toggle');
const mobileMenu = document.querySelector('#test-mobile-menu');
if (mobileToggle && mobileMenu) {
    const setMenu = (open) => {
        mobileMenu.hidden = !open;
        mobileToggle.setAttribute('aria-expanded', String(open));
    };
    mobileToggle.addEventListener('click', () => setMenu(mobileMenu.hidden));
    mobileMenu.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        setMenu(false);
        mobileToggle.focus();
    });
}

const bookingButton = document.querySelector('[data-test-booking]');
if (bookingButton) {
    const bookingFormLink = create('a', bookingButton.textContent.trim(), {
        href: local(languagePath + 'kontakt') + '?test-topic=tour',
        className: bookingButton.className,
    });
    bookingButton.replaceWith(bookingFormLink);
}

const totalPrice = () => cart.reduce((total, item) => total + item.quantity * item.price, 0);
const transportPrice = () => cart.reduce((total, item) => total + item.quantity, 0) > 6 ? 12 : 9;
const flow = document.querySelector('#test-shop-flow');
const emptyCart = flow?.dataset.view === 'ostukorv' ? [...flow.childNodes] : [];

function renderCart() {
    if (!cart.length) {
        flow.replaceChildren(...emptyCart);
        return;
    }
    const list = create('div', '', { className: 'test-cart' });
    cart.forEach((item) => {
        const row = create('div', '', { className: 'test-cart-row' });
        const product = create('a', item.name, { href: local(languagePath + 'pood/' + item.slug) });
        const units = create('input', '', { type: 'number', min: '1', max: String(Math.max(50, item.quantity)), value: item.quantity });
        units.setAttribute('aria-label', translate('Kogus: ', 'Quantity: ') + item.name);
        units.addEventListener('change', () => {
            item.quantity = quantity(units);
            saveCart();
            renderCart();
        });
        const remove = create('button', translate('Eemalda', 'Remove'), { type: 'button', className: 'btn btn--light btn--sm' });
        remove.addEventListener('click', () => {
            cart = cart.filter((line) => line.slug !== item.slug);
            saveCart();
            renderCart();
        });
        row.append(product, units, create('strong', currency.format(item.quantity * item.price)), remove);
        list.append(row);
    });
    const subtotal = create('p', translate('Vahesumma ', 'Subtotal ') + currency.format(totalPrice()), { className: 'lead' });
    const next = create('a', translate('Edasi kassasse', 'Go to checkout'), { className: 'btn btn--primary', href: local(languagePath + 'kassa') });
    flow.replaceChildren(list, subtotal, next);
}

function field(et, en, name, type = 'text') {
    const label = create('label', translate(et, en));
    label.append(create('input', '', { name, type, required: true }));
    return label;
}

function renderCheckout() {
    if (!cart.length) {
        flow.replaceChildren(create('p', translate('Sinu ostukorv on hetkel tühi.', 'Your cart is empty.')),
            create('a', translate('Vaata veinivalikut', 'Browse wines'), { className: 'btn btn--primary', href: local(languagePath + 'pood') }));
        return;
    }
    const form = create('form', '', { className: 'test-form' });
    form.setAttribute('data-test-form', '');
    form.append(
        field('Nimi', 'Name', 'name'), field('E-post', 'Email', 'email', 'email'),
        field('Telefon', 'Phone', 'phone', 'tel'), field('Tarneaadress', 'Delivery address', 'address'),
        field('Linn või vald', 'Town or municipality', 'town'), field('Sihtnumber', 'Postal code', 'postcode'),
    );
    const shipping = create('p', translate('Kulleriga tarne ', 'Courier delivery ') + currency.format(transportPrice()));
    const total = create('p', translate('Kokku ', 'Total ') + currency.format(totalPrice() + transportPrice()), { className: 'lead' });
    const note = create('p', translate('Makseviis: testmakse. Krediitkaardiandmeid ei küsita.', 'Payment method: test payment. No card details are requested.'));
    const status = create('p', '', { className: 'test-notice' });
    status.setAttribute('role', 'status');
    form.append(shipping, total, note,
        create('button', translate('Vormista testtellimus', 'Place test order'), { type: 'submit', className: 'btn btn--primary' }), status);
    flow.replaceChildren(form);
}

if (flow?.dataset.view === 'ostukorv') renderCart();
if (flow?.dataset.view === 'kassa') renderCheckout();

const topic = document.querySelector('select[name="topic"]');
if (topic && new URLSearchParams(location.search).get('test-topic') === 'tour') {
    const tour = [...topic.options].find((option) => /tuuri broneering|tour booking/i.test(option.textContent));
    if (tour) topic.value = tour.value;
    topic.closest('form').querySelector('input[name="name"]').focus();
}

document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!form.matches('[data-test-form]')) return;
    event.preventDefault();
    const status = form.querySelector('[role="status"]');
    if (form.classList.contains('test-form')) {
        cart = [];
        saveCart();
        const success = create('p', translate('Testtellimus vormistatud. Makset ega päris tellimust ei tehtud.', 'Test order completed. No payment or real order was placed.'), { className: 'test-notice' });
        success.setAttribute('role', 'status');
        flow.replaceChildren(success,
            create('a', translate('Tagasi poodi', 'Back to shop'), { className: 'btn btn--primary', href: local(languagePath + 'pood') }));
    } else {
        status.textContent = translate('Test õnnestus. Sõnumit päriselt ei saadetud.', 'Test completed. No message was sent.');
        form.reset();
    }
});

updateBadge();
