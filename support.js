// Support direct links from the app, privacy page and answers search.
function revealAnswer() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('details')) {
        target.open = true;
        target.scrollIntoView({block:'start'});
    }
}
window.addEventListener('hashchange', revealAnswer);
revealAnswer();

const search = find('search');
const field = search.querySelector('input');
const results = find('.results');
const hits = find('#hits');
const clear = search.querySelector('button');
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const entries = [];
function indexEntry(label, body, id, guide) {
    entries.push({label, title:normalize(label), body:normalize(body), id, guide});
}
document.querySelectorAll('.faq-item').forEach(item => {
    const category = item.closest('section').querySelector('h2').textContent;
    indexEntry(item.querySelector('summary').textContent, category + ' ' + item.textContent, item.id);
});
guides.forEach((a,i) => {
    a.id = 'guide-' + i;
    indexEntry(a.querySelector('.guide-name').textContent,
        a.querySelector('img').alt + ' ' + a.nextElementSibling.content.textContent, a.id, a);
});
indexEntry('Market data sources', find('#market-data').textContent, 'market-data');
indexEntry('Contact support', 'bug help report issue customer service contact email github', 'get-help');

function renderResults() {
    const query = normalize(field.value);
    search.querySelector('kbd').hidden = Boolean(field.value);
    clear.hidden = !field.value;
    results.hidden = !query;
    hits.replaceChildren();
    if (!query) return;
    const useful = query.split(' ').filter(t => !['i','is','do','to','my','can','the','how','a','and'].includes(t));
    const terms = useful.length ? useful : [query];
    const matches = entries.filter(entry => terms.every(term => entry.title.includes(term) || entry.body.includes(term)));
    const rank = entry => terms.reduce((n,t) => n + Number(entry.title.includes(t)),0);
    matches.sort((a,b) => rank(b)-rank(a));
    find('.results p').textContent = matches.length
        ? matches.length + (matches.length === 1 ? ' result' : ' results')
        : 'No matches. Try “restore”, “trade” or “account”.';
    for (const item of matches.length ? matches : [entries.at(-1)]) {
        const a = document.createElement('a');
        a.href = '#' + item.id;
        a.textContent = item.label + (item.guide ? ' · 2.3 preview' : '');
        a.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return;
            resetSearch();
            const target = document.getElementById(item.id);
            if (item.guide && typeof modal.showModal === 'function') {
                event.preventDefault();
                item.guide.focus();
                openGuide(item.guide);
            } else if (target.matches('details')) {
                target.open = true;
                target.querySelector('summary').focus({preventScroll:true});
            }
        });
        hits.append(a);
    }
    results.scrollTop = 0;
}
function resetSearch() {
    field.value = '';
    renderResults();
}
search.hidden = false;
clear.addEventListener('click', () => { resetSearch(); field.focus(); });
field.addEventListener('input', renderResults);
field.addEventListener('focus', renderResults);
field.addEventListener('click', () => { if (results.hidden) renderResults(); });
search.addEventListener('focusout', event => {
    if (event.relatedTarget && !search.contains(event.relatedTarget)) results.hidden = true;
});
document.addEventListener('click', event => {
    if (!search.contains(event.target)) results.hidden = true;
});
document.addEventListener('keydown', event => {
    if (modal.open || event.metaKey || event.ctrlKey || event.altKey || event.isComposing) return;
    if (event.key === '/' && document.activeElement !== field) {
        event.preventDefault();
        field.focus();
        return;
    }
    if (!search.contains(event.target)) return;
    const links = Array.from(hits.children);
    if (event.key === 'Escape') {
        event.preventDefault();
        resetSearch();
        field.focus();
    } else if (event.key === 'Enter' && event.target === field) {
        event.preventDefault();
        links[0]?.click();
    } else if (links.length && ['ArrowDown','ArrowUp'].includes(event.key)) {
        event.preventDefault();
        const prev = links.indexOf(document.activeElement);
        const next = event.key === 'ArrowDown' ? prev + 1 : prev - 1;
        (links[next] || field).focus();
    }
});
