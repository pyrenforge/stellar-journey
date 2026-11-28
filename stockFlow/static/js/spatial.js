/* Pointer effects are scoped to non-form cards. Business actions remain untouched. */
$(function () {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const userEnabled = true;
  let frame = 0;
  let activeCard = null;
  function clearTilt() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (activeCard) {
      activeCard.style.removeProperty('--spatial-rx');
      activeCard.style.removeProperty('--spatial-ry');
      activeCard = null;
    }
  }
  function syncMotion() {
    const enabled = userEnabled && !reducedMotion.matches;
    document.body.classList.toggle('motion-paused', !enabled);
    if (!enabled) clearTilt();
  }
  reducedMotion.addEventListener('change', syncMotion);
  finePointer.addEventListener('change', clearTilt);
  $(document).on('pointermove', '.stat, .order-card', function (event) {
    if (!userEnabled || reducedMotion.matches || !finePointer.matches || event.originalEvent.pointerType === 'touch') return;
    const card = this;
    if (activeCard !== card) { clearTilt(); activeCard = card; }
    const rect = card.getBoundingClientRect();
    const x = Math.max(-.5, Math.min(.5, (event.clientX - rect.left) / rect.width - .5));
    const y = Math.max(-.5, Math.min(.5, (event.clientY - rect.top) / rect.height - .5));
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(function () {
      card.style.setProperty('--spatial-rx', (-y * 4).toFixed(2) + 'deg');
      card.style.setProperty('--spatial-ry', (x * 4).toFixed(2) + 'deg');
      frame = 0;
    });
  }).on('pointerleave', '.stat, .order-card', clearTilt);
  $(window).on('blur', clearTilt);
  $(document).on('show.bs.modal', clearTilt);
  syncMotion();
  // Keep navigation immediate and show plain text until the destination loads.
  $(document).on('click', 'a[href]', function (event) {
    if (event.isDefaultPrevented() || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.which > 1 || this.target || this.hasAttribute('download')) return;
    const destination = new URL(this.href, location.href);
    if (destination.origin !== location.origin || destination.pathname === location.pathname || /\.(zip|csv|pdf)$/i.test(destination.pathname)) return;
    $('#pageContent').attr('aria-busy', 'true').html('<div class="loading-state" role="status">Loading…</div>');
  });
  $(window).on('pageshow', function (event) {
    if (event.originalEvent.persisted) SF.refresh().always(() => $('#pageContent').removeAttr('aria-busy'));
  });
});

/* Hide only the path group after mouse inactivity, never during keyboard use. */
$(function () {
  const $path = $('.nav-path');
  const mouseAvailable = window.matchMedia('(hover: hover) and (pointer: fine)');
  let idleTimer;
  function showPath() {
    window.clearTimeout(idleTimer);
    $path.removeClass('path-idle');
    if (!mouseAvailable.matches || $path.find(':focus').length) return;
    idleTimer = window.setTimeout(function () {
      if (!$path.find(':focus').length) $path.addClass('path-idle');
    }, 3000);
  }
  $(document).on('pointermove.pathVisibility pointerdown.pathVisibility', function (event) {
    if (event.originalEvent.pointerType === 'touch') {
      window.clearTimeout(idleTimer);
      $path.removeClass('path-idle');
      return;
    }
    showPath();
  }).on('keydown.pathVisibility', showPath);
  $path.on('focusin.pathVisibility focusout.pathVisibility', showPath);
  $(window).on('pagehide.pathVisibility', function () { window.clearTimeout(idleTimer); });
  $(window).on('pageshow.pathVisibility', showPath);
  mouseAvailable.addEventListener('change', showPath);
  showPath();
});
