(() => {
  'use strict';
  const awardKey = 'hawkins-75810:two-worlds:light';
  let dialog, start, warmup;
  const sources = ['assets/living.webp', 'assets/other.webp'];
  // Load both views together as soon as the room shortcut comes into view.
  function prepare() {
    if (warmup) return;
    warmup = sources.map(src => {
      const image = new Image();
      image.src = src;
      return image;
    });
  }
  document.getElementById('more')?.addEventListener('click',prepare,{once:true});

  function create() {
    dialog = document.createElement('dialog');
    dialog.id = 'twoWorlds';
    dialog.setAttribute('aria-labelledby', 'tw-name');
    dialog.innerHTML = `
      <div class="tw-wrap">
        <div class="tw-head">
          <button class="tw-back" type="button" aria-label="Вернуться к сборке" autofocus>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>
          </button>
          <h2 id="tw-name">Два мира</h2>
          <div class="tw-sub">Гостиная Джойс</div>
          <div class="tw-rule" aria-hidden="true"><i></i></div>
        </div>
        <div class="tw-scene">
          <div class="tw-photos">
            <img class="tw-cold" alt="" draggable="false">
            <div class="tw-window"><img class="tw-warm" alt="" draggable="false"></div>
          </div>
          <button class="tw-side tw-left" type="button" aria-label="Показать Хоукинс"><span>Хоукинс</span></button>
          <button class="tw-side tw-right" type="button" aria-label="Показать Изнанку"><span>Изнанка</span></button>
          <input type="range" min="0" max="100" value="50" aria-label="Граница двух миров" aria-describedby="tw-hint">
          <div class="tw-line"></div>
          <div class="tw-knob">
            <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path d="m8 8-5 5 5 5m10-10 5 5-5 5"/></svg>
          </div>
          <div class="tw-unavailable" hidden>
            <div role="status">Не удалось загрузить обе комнаты</div>
            <button type="button">Попробовать снова</button>
          </div>
        </div>
        <div id="tw-hint" hidden>Потяни границу и сравни комнаты</div>
        <div class="tw-panel">
          <div class="tw-rule" aria-hidden="true"><i></i></div>
          <div class="tw-question" id="tw-question"><span>Что изменилось в гирлянде?</span></div>
          <div class="tw-options" role="group" aria-labelledby="tw-question">
            <button type="button" data-correct><span>Лампы погасли</span></button>
            <button type="button"><span>Сменился цвет</span></button>
          </div>
          <div class="tw-feedback" role="status" aria-live="polite"></div>
          <button class="tw-action" type="button">Показать ответ</button>
          <button class="tw-retry" type="button" hidden>Ещё раз</button>
        </div>
      </div>`;
    document.body.append(dialog);
    const find = s => dialog.querySelector(s);
    const scene = find('.tw-scene'), slider = find('input'), options = find('.tw-options');
    const action = find('.tw-action'), feedback = find('.tw-feedback');
    const unavailable = find('.tw-unavailable'), retry = find('.tw-retry');
    const photos = [find('.tw-warm'), find('.tw-cold')];
    const aperture = find('.tw-window'), line = find('.tw-line'), knob = find('.tw-knob');
    const title = find('#tw-name'), subtitle = find('.tw-sub');
    let watchdog, bounds, frame = 0, target, painted;
    let pointer = null, initial, changed, won = false;

    function loadPhotos() {
      const msg = unavailable.querySelector('[role=status]');
      const again = unavailable.querySelector('button');
      function ready() {
        if (!photos.every(img => img.complete && img.naturalWidth)) return false;
        clearTimeout(watchdog);
        unavailable.hidden = true;
        scene.removeAttribute('aria-busy');
        warmup = null;
        return true;
      }
      if (ready()) return;
      clearTimeout(watchdog);
      unavailable.hidden = false;
      scene.setAttribute('aria-busy','true');
      msg.textContent = 'Открываем два мира…';
      again.hidden = true;
      function failed() {
        if (ready()) return;
        clearTimeout(watchdog);
        msg.textContent = 'Не удалось загрузить обе комнаты';
        again.hidden = false;
      }
      watchdog = setTimeout(failed,15000);
      photos.forEach((img, i) => {
        if (img.complete && img.naturalWidth) return;
        img.onload = ready;
        img.onerror = failed;
        // WebKit can reuse a failed response for an identical src, including after reconnection.
        img.src = sources[i] + (img.hasAttribute('src') ? '?retry=' + Date.now() : '');
      });
      ready();
    }

    function move(value) {
      slider.value = value;
      const warm = slider.valueAsNumber;
      if (painted === warm) return;
      painted = warm;
      // Keep both images and the header art stationary. Only expose a different strip.
      aperture.style.width = warm + '%';
      line.style.setProperty('--tw-split', warm + '%');
      knob.style.setProperty('--tw-split', warm + '%');
      slider.setAttribute('aria-valuetext', 'Хоукинс ' + warm + ' %, Изнанка ' + (100 - warm) + ' %');
      // The half-open room keeps its red glow. Blue builds as the cold side fills it.
      const t = (1 - warm / 100) ** 3;
      const blend = (a, b) => Math.round(a + (b - a) * t);
      const glow = [blend(255, 75), blend(76, 190), blend(58, 255)].join(',');
      title.style.setProperty('--tw-glow', glow);
      knob.style.setProperty('--tw-glow', glow);
      subtitle.style.setProperty('--tw-ice', (100*t).toFixed(1) + '%');
    }
    function compare() {
      if (dialog.dataset.phase !== 'compare') return;
      dialog.dataset.phase = 'question';
      action.hidden = false;
    }
    function finish(correct) {
      dialog.dataset.phase = 'answer';
      options.hidden = true;
      let label = 'Ответ';
      if (correct === true) {
        label = won ? 'Верно! Огонёк уже твой' : 'Верно! Ты зажёг огонёк';
        won = true;
        try { localStorage.setItem(awardKey, '1'); window.progressBridge?.changed(); } catch {}
        feedback.classList.add('tw-lit');
      } else if (correct === false) {
        label = 'Присмотрись к проводу';
      }
      feedback.innerHTML = '<strong>' + label + '</strong>В Изнанке лампы погасли, а провод оплели лианы.';
      action.hidden = false;
      action.textContent = 'К сборке';
      retry.hidden = false;
      (correct ? action : retry).focus({ preventScroll: true });
    }
    function paint() {
      frame = 0;
      move(target);
      if (Math.abs(slider.valueAsNumber - initial) >= 2) changed = true;
    }
    function drag(event) {
      target = 100 * (event.clientX - bounds.left) / bounds.width;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function stop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      pointer = null;
      scene.classList.remove('tw-drag');
    }
    scene.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !unavailable.hidden || event.target.closest('button')) return;
      bounds = scene.getBoundingClientRect();
      pointer = event.pointerId;
      initial = slider.valueAsNumber;
      changed = false;
      scene.setPointerCapture(pointer);
      scene.classList.add('tw-drag');
      if (event.pointerType === 'mouse') slider.focus({ preventScroll: true });
      event.preventDefault();
      drag(event);
    });
    scene.addEventListener('pointermove', event => {
      if (pointer === event.pointerId) drag(event);
    });
    function release(event) {
      if (pointer !== event.pointerId) return;
      if (event.type === 'pointerup') drag(event);
      stop();
      paint();
      if (changed) compare();
    }
    dialog.addEventListener('close', stop);
    window.addEventListener('resize', stop);
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(name => scene.addEventListener(name, release));
    slider.oninput = () => { move(slider.value); compare(); };
    find('.tw-left').onclick = () => { move(100); compare(); };
    find('.tw-right').onclick = () => { move(0); compare(); };
    find('.tw-unavailable button').onclick = loadPhotos;
    find('.tw-back').onclick = () => dialog.close();
    options.onclick = event => {
      const answer = event.target.closest('button');
      if (answer && !options.hidden) finish(answer.hasAttribute('data-correct'));
    };
    action.onclick = () => dialog.dataset.phase === 'answer' ? dialog.close() : finish();
    dialog.addEventListener('keydown', event => event.stopPropagation());
    function reset() {
      dialog.dataset.phase = 'compare';
      options.hidden = false;
      retry.hidden = true;
      action.hidden = true;
      feedback.classList.remove('tw-lit');
      feedback.textContent = '';
      action.textContent = 'Показать ответ';
      stop();
      move(50);
    }
    retry.onclick = () => {
      reset();
      slider.focus({preventScroll:true});
    };
    start = () => {
      try { won = won || localStorage.getItem(awardKey) === '1'; } catch {}
      reset();
      loadPhotos();
      dialog.showModal();
      dialog.scrollTop = 0;
    };
  }

  window.openWorlds = () => {
    if (!dialog) create();
    if (!dialog.open) start();
  };
})();
