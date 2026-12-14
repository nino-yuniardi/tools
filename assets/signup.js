/* Optional email sign-up box for tools.nino.studio.
   Put <div data-ns-signup data-tool="fairprice"></div> where the box should go.
   Optional attributes: data-btn-bg, data-btn-fg (button colours). */
(function () {
  var HOOK = 'https://hooks.zapier.com/hooks/catch/9977655/LmpZngFbt8HFnmP8/';
  var CSS = '.nsu{box-sizing:border-box;max-width:560px;margin:40px 0 8px;' + 'padding:18px;border:1px solid;border-color:color-mix(in srgb,currentColor 28%,transparent);border-radius:10px;display:flex;flex-direction:column;gap:10px;font-family:inherit;color:inherit;text-align:left}' +
    '.nsu *{box-sizing:border-box}.nsu h2{color:inherit;text-transform:none;margin:0;font:inherit;font-weight:700;font-size:1.15em;letter-spacing:0}' +
    '.nsu p{margin:0;font-size:.92em;line-height:1.45}' +
    '.nsu .nsu-l{font-size:.82em;font-weight:600;opacity:.8}' +
    '.nsu input[type=email]{font:inherit;font-size:16px;width:100%;padding:11px 12px;border:1px solid rgba(0,0,0,.28);border-radius:7px;background:#fff;color:#161513}' +
    '.nsu input[type=email]:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.nsu .nsu-ck{display:flex;gap:10px;align-items:flex-start;font-size:.95em;font-weight:600;cursor:pointer}' +
    '.nsu .nsu-ck input{width:18px;height:18px;margin:2px 0 0;flex:none}' +
    '.nsu .nsu-ck small{display:block;font-weight:400;font-size:.88em;opacity:.8}' +
    '.nsu .nsu-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}' +
    '.nsu button{font:inherit;font-weight:600;font-size:1em;padding:12px 16px;border:0;border-radius:7px;cursor:pointer;background:var(--nsu-bg,#161513);color:var(--nsu-fg,#FDFBF2)}' +
    '.nsu button:disabled{opacity:.6;cursor:progress}' +
    '.nsu .nsu-msg{font-weight:600}.nsu .nsu-msg:empty{display:none}' +
    '.nsu.done>:not(h2):not(.nsu-msg){display:none}';

  function build(slot) {
    var tool = slot.getAttribute('data-tool') || 'hub';
    var f = document.createElement('form');
    f.className = 'nsu'; f.noValidate = true;
    if (slot.getAttribute('data-btn-bg')) f.style.setProperty('--nsu-bg', slot.getAttribute('data-btn-bg'));
    if (slot.getAttribute('data-btn-fg')) f.style.setProperty('--nsu-fg', slot.getAttribute('data-btn-fg'));
    var id = 'nsu-' + tool;
    f.innerHTML =
      '<h2>New tools by email</h2>' +
      '<p>Optional. The tools are free either way. Leave your email and Nino Studio will send new tools, with an occasional studio letter. Unsubscribe any time.</p>' +
      '<label class="nsu-l" for="' + id + '">Email</label>' +
      '<input type="email" id="' + id + '" autocomplete="email" inputmode="email" placeholder="you@example.com">' +
      '<label class="nsu-ck"><input type="checkbox" data-k="making"' + (slot.getAttribute('data-default') === 'collecting' ? '' : ' checked') + '><span>Art making<small>Tools, workshops, Spice Art Club</small></span></label>' +
      '<label class="nsu-ck"><input type="checkbox" data-k="collecting"' + (slot.getAttribute('data-default') === 'collecting' ? ' checked' : '') + '><span>Collecting<small>New work and releases</small></span></label>' +
      '<input type="text" name="website" class="nsu-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<button type="submit">Keep me posted</button>' +
      '<p class="nsu-msg" role="status"></p>';
    var email = f.querySelector('input[type=email]'), btn = f.querySelector('button'), msg = f.querySelector('.nsu-msg');
    function done(t) { f.classList.add('done'); msg.textContent = t; }
    try { if (localStorage.getItem('ns_news')) done('You are on the list. Thank you.'); } catch (e) {}
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var em = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { msg.textContent = 'That email does not look right. Check it and try again.'; email.focus(); return; }
      btn.disabled = true; btn.textContent = 'Sending...'; msg.textContent = '';
      var body = new URLSearchParams({
        email: em, tool: tool,
        making: f.querySelector('[data-k=making]').checked ? '1' : '',
        collecting: f.querySelector('[data-k=collecting]').checked ? '1' : '',
        website: f.querySelector('.nsu-hp').value
      });
      fetch(HOOK, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        try { localStorage.setItem('ns_news', '1'); } catch (e) {}
        done('Thank you. You are on the list.');
      }, function () {
        btn.disabled = false; btn.textContent = 'Keep me posted';
        msg.textContent = 'That did not send. Check your connection and try again.';
      });
    });
    slot.appendChild(f);
  }

  function init() {
    var slots = document.querySelectorAll('[data-ns-signup]');
    if (!slots.length) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    Array.prototype.forEach.call(slots, build);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
