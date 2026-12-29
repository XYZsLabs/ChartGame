// Leave the still frame in place on a slow connection or when motion is reduced.
const candle = document.querySelector('.stage video');
const motion = document.querySelector('.motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let wantsMotion = !reduced.matches && !navigator.connection?.saveData;
let visible = true;

function updateMotion() {
    const playing = !candle.paused;
    motion.classList.toggle('playing', playing);
    motion.setAttribute('aria-label', (playing ? 'Pause' : 'Play') + ' candle animation');
}
function syncMotion() {
    if (!wantsMotion || !visible || document.hidden || document.querySelector('dialog[open]')) {
        candle.pause();
        return;
    }
    if (!candle.hasAttribute('src')) candle.src = candle.dataset.source;
    candle.play().catch(error => {
        if (error.name === 'NotAllowedError') wantsMotion = false;
        updateMotion();
    });
}

if (candle.canPlayType('video/mp4')) {
    candle.addEventListener('play', updateMotion);
    candle.addEventListener('pause', updateMotion);
    candle.addEventListener('error', () => {
        motion.hidden = true;
        wantsMotion = false;
        candle.removeAttribute('src');
        candle.load();
    }, {once:true});
    motion.hidden = false;
    motion.addEventListener('click', () => {
        wantsMotion = candle.paused;
        syncMotion();
    });
    reduced.addEventListener('change', () => {
        if (reduced.matches) {
            wantsMotion = false;
            syncMotion();
        }
    });
    document.addEventListener('visibilitychange', syncMotion);
    new MutationObserver(syncMotion).observe(document.querySelector('dialog'), {attributeFilter:['open']});
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncMotion();
        }).observe(candle);
    } else {
        syncMotion();
    }
}

// The choices and reveal use the two states of the in-app chart lesson.
const lesson = document.querySelector('#try');
const choices = lesson.querySelector('.choices');
const feedback = lesson.querySelector('.feedback');
const question = lesson.querySelector('.before');
const reveal = lesson.querySelector('.after');
function showResult(answer) {
    const answered = Boolean(answer);
    if (answered) {
        feedback.querySelector('strong').textContent = answer === 'above' ? 'Correct. It closed above.' : 'It closed above the line.';
    }
    choices.hidden = question.hidden = answered;
    feedback.hidden = reveal.hidden = !answered;
    (answered ? feedback.querySelector('p') : choices.querySelector('button')).focus({preventScroll:true});
}

choices.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => showResult(button.value));
});
lesson.querySelector('.again').addEventListener('click', () => showResult());
lesson.hidden = false;
document.querySelector('.try-link').hidden = false;
