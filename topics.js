// Keep the table of contents in sync as readers scroll.
const rail = [...document.querySelectorAll('.topic-links a')];
const topics = rail.map(a => document.getElementById(a.hash.slice(1)));
let scheduled = false;
function highlightTopic() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
        scheduled = false;
        const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        let active = 0;
        topics.forEach((section, i) => {
            if (bottom || section.getBoundingClientRect().top <= 110) active = i;
        });
        rail.forEach((a,i) => i === active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
    });
}
window.addEventListener('scroll', highlightTopic, {passive:true});
window.addEventListener('resize', highlightTopic);
document.addEventListener('toggle', highlightTopic, true);
highlightTopic();
