(() => {
  const el = {
    hh: document.getElementById('hh'),
    mm: document.getElementById('mm'),
    ss: document.getElementById('ss'),
    ampm: document.getElementById('ampm'),
    weekday: document.getElementById('weekday'),
    date: document.getElementById('date'),
    tzname: document.getElementById('tzname'),
    toggleFormat: document.getElementById('toggleFormat'),
    toggleSeconds: document.getElementById('toggleSeconds'),
  };

  // Detect viewer's IANA timezone (auto from browser)
  const detectedTZ = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
  el.tzname.textContent = detectedTZ;

  // Settings (persisted)
  const settings = {
    is24h: JSON.parse(localStorage.getItem('stormClock.is24h') ?? 'true'),
    showSeconds: JSON.parse(localStorage.getItem('stormClock.showSeconds') ?? 'true'),
  };

  function updateButtons(){
    el.toggleFormat.setAttribute('aria-pressed', String(settings.is24h));
    el.toggleFormat.textContent = settings.is24h ? '24h' : '12h';
    el.toggleSeconds.setAttribute('aria-pressed', String(settings.showSeconds));
  }
  updateButtons();

  el.toggleFormat.addEventListener('click', () => {
    settings.is24h = !settings.is24h;
    localStorage.setItem('stormClock.is24h', JSON.stringify(settings.is24h));
    updateButtons();
    tick(); // reflect immediately
  });

  el.toggleSeconds.addEventListener('click', () => {
    settings.showSeconds = !settings.showSeconds;
    localStorage.setItem('stormClock.showSeconds', JSON.stringify(settings.showSeconds));
    updateButtons();
    document.querySelector('.ss').style.display = settings.showSeconds ? '' : 'none';
    // Also hide the nearest preceding separator when seconds are off
    for (const sep of document.querySelectorAll('.sep')) sep.style.display = '';
    if(!settings.showSeconds){
      const seps = document.querySelectorAll('.sep');
      if(seps.length) seps[seps.length - 1].style.display = 'none';
    }
  });

  // Apply initial seconds visibility
  if(!settings.showSeconds){
    document.querySelector('.ss').style.display = 'none';
    const seps = document.querySelectorAll('.sep');
    if(seps.length) seps[seps.length - 1].style.display = 'none';
  }

  // Format helpers
  const WEEKDAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function pad(n){ return n.toString().padStart(2,'0'); }

  function tick(){
    const now = new Date(); // uses the viewer's local timezone automatically

    let hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    if(settings.is24h){
      el.ampm.textContent = '';
      el.hh.textContent = pad(hours);
    }else{
      const am = hours < 12;
      const h12 = hours % 12 || 12;
      el.ampm.textContent = am ? 'AM' : 'PM';
      el.hh.textContent = pad(h12);
    }

    el.mm.textContent = pad(minutes);
    el.ss.textContent = pad(seconds);

    // Date line
    el.weekday.textContent = WEEKDAYS[now.getDay()];
    el.date.textContent = `${pad(now.getDate())} ${MONTHS_SHORT[now.getMonth()]} ${now.getFullYear()}`;
  }

  // Smooth updates. If user prefers reduced motion, just interval.
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    setInterval(tick, 1000);
  } else {
    let lastSec = -1;
    function rafLoop(){
      const now = new Date();
      if(now.getSeconds() !== lastSec){
        lastSec = now.getSeconds();
        tick();
      }
      requestAnimationFrame(rafLoop);
    }
    rafLoop();
  }

  // Initial paint
  tick();
})();
