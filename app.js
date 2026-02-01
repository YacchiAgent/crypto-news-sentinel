const NEWS_API = "https://min-api.cryptocompare.com/data/v2/news/?lang=EN";
const TICKER_API = "https://min-api.cryptocompare.com/data/pricemultifull?fsyms=BTC,ETH,SOL,BNB,ADA&tsyms=USD";

// DOM Elements
const highlightNews = document.getElementById('highlight-news');
const newsFeed = document.getElementById('news-feed');
const tickerContent = document.getElementById('ticker-content');
const categoryFilters = document.getElementById('category-filters');
const dateDisplay = document.getElementById('current-date');

let allNews = [];

// Initialize
async function init() {
    updateClock();
    setInterval(updateClock, 1000);
    await fetchTicker();
    await fetchNews();
}

function updateClock() {
    const now = new Date();
    dateDisplay.textContent = now.toLocaleTimeString() + " | " + now.toLocaleDateString();
}

// Fetch Market Ticker
async function fetchTicker() {
    try {
        const res = await fetch(TICKER_API);
        const { DISPLAY } = await res.json();

        tickerContent.innerHTML = '';
        const symbols = ['BTC', 'ETH', 'SOL', 'BNB', 'ADA'];

        symbols.forEach(sym => {
            const data = DISPLAY[sym].USD;
            const item = document.createElement('div');
            item.className = 'ticker-item';
            item.innerHTML = `
                <span>${sym}</span>
                <span class="val ${data.CHANGEPCT24HOUR.startsWith('-') ? 'down' : 'up'}">${data.PRICE}</span>
            `;
            tickerContent.appendChild(item);
        });
    } catch (err) {
        console.error("Ticker Error:", err);
    }
}

// Fetch News Articles
async function fetchNews() {
    try {
        const res = await fetch(NEWS_API);
        const { Data } = await res.json();
        allNews = Data;
        renderNews(allNews);
    } catch (err) {
        console.error("News Error:", err);
    }
}

function renderNews(articles) {
    if (articles.length === 0) return;

    // Highlight the first article
    const main = articles[0];
    highlightNews.innerHTML = `
        <img class="highlight-img" src="${main.imageurl}" alt="">
        <div class="highlight-content">
            <span class="meta">${main.source_info.name.toUpperCase()} / ${new Date(main.published_on * 1000).toLocaleDateString()}</span>
            <h2><a href="${main.url}" target="_blank">${main.title}</a></h2>
            <p>${main.body.substring(0, 200)}...</p>
            <br>
            <a href="${main.url}" target="_blank" style="font-weight:700; border-bottom: 2px solid var(--accent-red); padding-bottom:2px">READ_FULL_STORY</a>
        </div>
    `;

    // Render the rest in feed
    newsFeed.innerHTML = '';
    articles.slice(1, 15).forEach(art => {
        const card = document.createElement('article');
        card.className = 'entry-card';
        card.innerHTML = `
            <img class="entry-img" src="${art.imageurl}" alt="">
            <div class="entry-content">
                <span class="meta" style="font-size:0.7rem; color:var(--text-muted)">${art.source_info.name.toUpperCase()}</span>
                <h3><a href="${art.url}" target="_blank">${art.title}</a></h3>
            </div>
        `;
        newsFeed.appendChild(card);
    });
}

// Filters
categoryFilters.addEventListener('click', (e) => {
    if (e.target.tagName !== 'LI') return;

    document.querySelectorAll('#category-filters li').forEach(li => li.classList.remove('active'));
    e.target.classList.add('active');

    const cat = e.target.getAttribute('data-cat');
    if (cat === 'ALL') {
        renderNews(allNews);
    } else {
        const filtered = allNews.filter(art => art.categories.includes(cat));
        renderNews(filtered.length > 0 ? filtered : allNews.slice(0, 10)); // Fallback if no specific category match
    }
});

init();
setInterval(fetchTicker, 30000); // 30s refresh for prices
