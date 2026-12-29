// Shared preview viewer. Ordinary links work even without JavaScript.
const find = selector => document.querySelector(selector);
const guides = Array.from(document.querySelectorAll('.guide-link'));
const modal = find('dialog');
const display = find('.display');

function openGuide(link, still = false) {
    const inline = link.hasAttribute('data-template');
    const isVideo = !still && link.hasAttribute('data-captions');
    const preview = inline ? {src:link.href, alt:link.dataset.alt} : link.querySelector('img');
    const title = inline ? link.dataset.title : link.querySelector('.guide-name').textContent;
    const steps = inline ? document.getElementById(link.dataset.template) : link.closest('.guide').querySelector('template');
    const media = document.createElement(isVideo ? 'video' : 'img');
    if (isVideo) {
        media.controls = true;
        media.playsInline = true;
        media.poster = preview.src;
        media.setAttribute('aria-label', title);
        const captions = document.createElement('track');
        captions.kind = 'captions';
        captions.srclang = 'en';
        captions.label = 'English';
        captions.src = link.dataset.captions;
        media.append(captions);
        media.src = link.href;
    } else {
        media.alt = preview.alt;
        media.src = preview.src;
    }
    display.replaceChildren(media);
    find('#media-title').textContent = title;
    find('#media-type').textContent = 'Version 2.3 preview · ' + (isVideo ? 'Video' : 'Screenshot');
    find('.steps').replaceChildren(steps.content.cloneNode(true));
    find('.full-size').href = preview.src;
    modal.showModal();
    modal.scrollTop = 0;
    if (isVideo) media.play().catch(() => { /* Native controls remain available. */ });
}

if (typeof modal.showModal === 'function') {
    document.addEventListener('click', event => {
        const link = event.target.closest('a.guide-link, a[data-screenshot]');
        if (!link || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button !== 0) return;
        const guide = link.hasAttribute('data-screenshot') && !link.hasAttribute('data-template')
            ? guides.find(a => a.querySelector('img').src === link.href) : link;
        if (!guide) return;
        event.preventDefault();
        openGuide(guide, link.hasAttribute('data-screenshot'));
    });
    find('.close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', event => {
        if (event.target === modal) modal.close();
    });
    modal.addEventListener('close', () => {
        display.querySelector('video')?.pause();
        display.replaceChildren();
    });
}
