
// ===== Скрипт 1: идущие часы в заголовке вкладки (Title) =====
// BASE_TITLE задаётся на каждой странице перед подключением script.js
function updateTitleClock(){
    var now = new Date();
    var t = [now.getHours(), now.getMinutes(), now.getSeconds()]
        .map(function(n){ return String(n).padStart(2,'0'); }).join(':');
    document.title = BASE_TITLE + ' · ' + t;
}
setInterval(updateTitleClock, 1000);
updateTitleClock();

// ===== Панель настроек (шестерёнка) =====
function toggleSettings(){
    var p = document.getElementById('settingsPanel');
    p.hidden = !p.hidden;
}
document.addEventListener('click', function(e){
    var panel = document.getElementById('settingsPanel');
    if (panel && !panel.hidden && !panel.contains(e.target) && !e.target.closest('.gear')) {
        panel.hidden = true; // закрываем при клике вне панели
    }
});

// ===== Скрипт 2: выбор цвета фона =====
function setBackground(color){
    document.body.style.backgroundColor = color;
    // Сохраняем выбор, чтобы фон не сбрасывался при переходе между страницами
    try { localStorage.setItem('witcher-bg', color); } catch(e) {}
    // Если фон тёмный — автоматически включаем тёмную тему (светлый текст)
    var r = parseInt(color.slice(1,3), 16);
    var g = parseInt(color.slice(3,5), 16);
    var b = parseInt(color.slice(5,7), 16);
    var luminance = (r*299 + g*587 + b*114) / 1000;
    document.body.classList.toggle('dark', luminance < 128);
}

// ===== Восстановление сохранённого фона при загрузке страницы =====
(function(){
    var saved = null;
    try { saved = localStorage.getItem('witcher-bg'); } catch(e) {}
    if (!saved) return;
    function applySaved(){ setBackground(saved); }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applySaved);
    } else {
        applySaved();
    }
})();

// ===== Скрипт 3: текущая дата в pop-up =====
function showDate(){
    var now = new Date();
    var opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
    alert('Сегодня: ' + now.toLocaleDateString('ru-RU', opts));
}

// ===== Скрипт 4: автопрокрутка — чекбокс, работает только без активности =====
var autoScrollOn = false;
var idleTimer = null;   // таймер бездействия (5 секунд)
var scrollTimer = null; // таймер самой прокрутки

function toggleAutoScroll(cb){
    autoScrollOn = cb.checked;
    stopScroll();
    resetIdle();
}

// Любая активность пользователя — сбрасываем таймер, прокрутка встаёт
function onActivity(){
    if (autoScrollOn) { stopScroll(); resetIdle(); }
}

function resetIdle(){
    clearTimeout(idleTimer);
    if (!autoScrollOn) return;
    idleTimer = setTimeout(startScroll, 5000); // 5 секунд бездействия
}

function startScroll(){
    stopScroll();
    scrollTimer = setInterval(function(){
        var atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 5;
        if (atBottom) { stopScroll(); return; }
        window.scrollBy(0, 60);
    }, 90);
}

function stopScroll(){
    clearInterval(scrollTimer);
    scrollTimer = null;
}

// Отслеживаем только реальные действия пользователя (не прокрутку кодом)
['wheel','keydown','pointerdown','touchmove'].forEach(function(ev){
    window.addEventListener(ev, onActivity, { passive: true });
});

// ===== Закреплённая кнопка «Наверх» =====
window.addEventListener('scroll', function(){
    var btn = document.getElementById('toTop');
    if (btn) btn.classList.toggle('visible', window.scrollY > 400);
});
