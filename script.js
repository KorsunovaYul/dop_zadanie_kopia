    // Живые часы Уфы (UTC+5)
    const el = document.getElementById('ufa-time');
    function tick(){
      if(!el) return;
      try{
        el.textContent = new Intl.DateTimeFormat('ru-RU',{
          hour:'2-digit', minute:'2-digit', second:'2-digit',
          hour12:false, timeZone:'Asia/Yekaterinburg'
        }).format(new Date());
      }catch(e){
        const now = new Date();
        const ufa = new Date(now.getTime() + (now.getTimezoneOffset()*-60000) + 5*3600000);
        const p=n=>String(n).padStart(2,'0');
        el.textContent = `${p(ufa.getHours())}:${p(ufa.getMinutes())}:${p(ufa.getSeconds())}`;
      }
    }
    tick(); setInterval(tick,1000);	  

(function(){
  const rail = document.querySelector('.portfolio .rail');
  if(!rail) return;

  let isDown = false;
  let startX = 0;
  let startScroll = 0;

  // для инерции
  let lastX = 0;
  let lastT = 0;
  let velocity = 0;
  let rafId;

  // вычисляем «шаг» одной карточки (ширина + gap)
  function cardStep(){
    const card = rail.querySelector('.card');
    if(!card) return 1;
    const styles = getComputedStyle(rail);
    const gap = parseFloat(styles.columnGap || styles.gap || 0) || 0;
    return card.offsetWidth + gap;
  }

  function onPointerDown(e){
    isDown = true;
    rail.classList.add('dragging');
    rail.setPointerCapture?.(e.pointerId);
    cancelAnimationFrame(rafId);

    startX = e.clientX;
    startScroll = rail.scrollLeft;

    lastX = e.clientX;
    lastT = performance.now();
    velocity = 0;
  }

  function onPointerMove(e){
    if(!isDown) return;
    const now = performance.now();
    const dx = e.clientX - startX;
    rail.scrollLeft = startScroll - dx;

    // скорость пикс/мс
    const vx = (e.clientX - lastX) / (now - lastT || 1);
    // сглаживание скорости
    velocity = 0.8*velocity + 0.2*vx;

    lastX = e.clientX;
    lastT = now;
  }

  function snapToNearest(withMomentum = true){
    const step = cardStep();
    let target = rail.scrollLeft;

    if(withMomentum){
      // инерция (умножаем скорость на «силу»)
      target += -velocity * 500;   // 500 ≈ длительность в мс, подбирается
    }

    // целевой индекс карточки
    const index = Math.round(target / step);
    target = index * step;

    animateScroll(rail.scrollLeft, target);
  }

  function animateScroll(from, to){
    const duration = 450; // мс
    const start = performance.now();

    function easeOutCubic(x){ return 1 - Math.pow(1 - x, 3); }

    function frame(t){
      const p = Math.min(1, (t - start) / duration);
      const k = easeOutCubic(p);
      rail.scrollLeft = from + (to - from) * k;
      if(p < 1){ rafId = requestAnimationFrame(frame); }
      else { rail.classList.remove('dragging'); }
    }
    rafId = requestAnimationFrame(frame);
  }

  function onPointerUp(){
    if(!isDown) return;
    isDown = false;
    snapToNearest(true);
  }

  rail.addEventListener('pointerdown', onPointerDown);
  rail.addEventListener('pointermove', onPointerMove);
  rail.addEventListener('pointerup', onPointerUp);
  rail.addEventListener('pointercancel', onPointerUp);

  // колесо мыши — тоже со снапом (после прокрутки доскроллим)
  let wheelTimer;
  rail.addEventListener('wheel', () => {
    rail.classList.add('dragging'); // временно отключаем snap
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => snapToNearest(false), 90);
  }, {passive:true});
})();


// --- Двигающийся кружок "Тяните для просмотра..." ---
document.querySelectorAll('.thumb').forEach(thumb => {
  // создаём кружок внутри карточки
  const hint = document.createElement('div');
  hint.className = 'pull-hint';
  hint.innerHTML = '<span>Тяните для просмотра всех объектов</span>';
  thumb.appendChild(hint);

  thumb.addEventListener('mouseenter', () => {
    hint.style.opacity = '1';
  });

  thumb.addEventListener('mouseleave', () => {
    hint.style.opacity = '0';
  });

  thumb.addEventListener('mousemove', e => {
    // получаем координаты внутри карточки
    const rect = thumb.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // чуть левее и ниже курсора
    const offsetX = -40;   // сдвиг влево
    const offsetY = 40;    // сдвиг вниз

    hint.style.left = `${x + offsetX}px`;
    hint.style.top  = `${y + offsetY}px`;
  });
});
