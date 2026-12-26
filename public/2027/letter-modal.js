(function () {
  'use strict';

  // iconmcp outline SVGs (size 16, stroke 1.25, currentColor)
  var ICONS = {
    imageDown:
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><path d="M14 7.5 L14 4.75 C14 3.645 13.105 2.75 12 2.75 L4 2.75 C2.895 2.75 2 3.645 2 4.75 L2 11.25 C2 12.355 2.895 13.25 4 13.25 L7.5 13.25"/><circle cx="10.25" cy="6" r="1.25"/><path d="M2.25 12.25 L5.25 9.25 L7.5 11.5"/><line x1="11.75" y1="9.75" x2="11.75" y2="13.75"/><path d="M9.75 11.75 L11.75 13.75 L13.75 11.75"/></g></svg>',
    refresh:
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><path d="M13.75 8 A5.75 5.75 0 1 1 8 2.25 C9.6 2.25 11.1 2.9 12.25 4 L13.75 5.5"/><path d="M13.75 2.25 L13.75 5.5 L10.5 5.5"/></g></svg>',
    close:
      '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g><line x1="3.75" y1="3.75" x2="12.25" y2="12.25"/><line x1="12.25" y1="3.75" x2="3.75" y2="12.25"/></g></svg>',
  };

  var COPY = {
    EN: {
      kicker: 'OPEN ON JAN 1, 2027',
      title: 'A note for you',
      greeting: function (owner) { return 'Dear ' + owner + ','; },
      signLabel: 'Sealed with care,',
      hint: 'Click the seal to open',
      replay: 'Replay',
      save: 'Save image',
      close: 'Close',
      footerLeft: '2027 time capsule',
      footerRight: 'itznan.tech/2027',
    },
    HI: {
      kicker: '1 जनवरी 2027 को खुला',
      title: 'आपके लिए एक संदेश',
      greeting: function (owner) { return 'प्रिय ' + owner + ','; },
      signLabel: 'सस्नेह,',
      hint: 'खोलने के लिए मुहर पर क्लिक करें',
      replay: 'फिर देखें',
      save: 'इमेज सेव करें',
      close: 'बंद करें',
      footerLeft: '2027 टाइम कैप्सूल',
      footerRight: 'itznan.tech/2027',
    },
  };

  function pad2(n) {
    var v = Math.max(1, Number(n) || 1);
    return v < 10 ? '0' + v : String(v);
  }

  function safeFilename(name) {
    return String(name || 'friend')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'friend';
  }

  function wrapLines(ctx, text, maxWidth) {
    var lines = [];
    var paragraphs = String(text || '').replace(/\r\n/g, '\n').split('\n');
    for (var p = 0; p < paragraphs.length; p++) {
      var words = paragraphs[p].split(/\s+/);
      var current = '';
      for (var w = 0; w < words.length; w++) {
        var word = words[w];
        if (!word) continue;
        var candidate = current ? current + ' ' + word : word;
        if (ctx.measureText(candidate).width <= maxWidth) {
          current = candidate;
        } else {
          if (current) lines.push(current);
          // Break single very long word cleanly if needed
          if (ctx.measureText(word).width > maxWidth) {
            var chunk = '';
            for (var c = 0; c < word.length; c++) {
              var next = chunk + word[c];
              if (ctx.measureText(next).width > maxWidth && chunk) {
                lines.push(chunk);
                chunk = word[c];
              } else {
                chunk = next;
              }
            }
            current = chunk;
          } else {
            current = word;
          }
        }
      }
      lines.push(current);
    }
    return lines;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /**
   * Renders the final shareable stationery card + kraft envelope & broken wax seal
   * onto a high-res 1080x1350 portrait HTML5 Canvas.
   */
  function renderLetterCanvas(opts) {
    var sender = String(opts.senderName || 'Anonymous');
    var message = String(opts.message || '');
    var owner = String(opts.ownerName || 'Itznan');
    var num = pad2(opts.index || 1);
    var copy = COPY[opts.lang] || COPY.EN;

    var W = 1080;
    var H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // 1. Warm dark walnut desk background
    var bg = ctx.createRadialGradient(W * 0.68, H * 0.14, 40, W * 0.5, H * 0.5, 980);
    bg.addColorStop(0, '#5a3a22');
    bg.addColorStop(0.45, '#332013');
    bg.addColorStop(1, '#160d08');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle wood grain bands
    ctx.save();
    for (var i = 0; i < 42; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 210, 160, 0.022)' : 'rgba(0, 0, 0, 0.06)';
      ctx.fillRect(0, i * 34 + (i % 5) * 3, W, 12 + (i % 4) * 5);
    }
    ctx.restore();

    // Warm desk lamp glow in top-right corner
    var glow = ctx.createRadialGradient(W * 0.92, H * 0.06, 20, W * 0.92, H * 0.06, 520);
    glow.addColorStop(0, 'rgba(255, 208, 138, 0.34)');
    glow.addColorStop(0.55, 'rgba(255, 180, 96, 0.08)');
    glow.addColorStop(1, 'rgba(255, 180, 96, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 2. Kraft envelope tucked behind the letter card
    ctx.save();
    ctx.translate(W * 0.45, H * 0.34);
    ctx.rotate(-0.14);
    var ew = 760;
    var eh = 490;
    var ex = -ew / 2;
    var ey = -eh / 2;

    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 46;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 26;

    var envGrad = ctx.createLinearGradient(ex, ey, ex + ew, ey + eh);
    envGrad.addColorStop(0, '#c98e57');
    envGrad.addColorStop(0.52, '#a96e3d');
    envGrad.addColorStop(1, '#844f27');
    roundRectPath(ctx, ex, ey, ew, eh, 6);
    ctx.fillStyle = envGrad;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    // Flap triangle on back envelope
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex + ew, ey);
    ctx.lineTo(ex + ew / 2, ey + eh * 0.52);
    ctx.closePath();
    var flapGrad = ctx.createLinearGradient(ex, ey, ex, ey + eh * 0.52);
    flapGrad.addColorStop(0, '#b97e48');
    flapGrad.addColorStop(1, '#935c30');
    ctx.fillStyle = flapGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(65, 34, 12, 0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle crimson wax seal right above the card
    var sx = ex + ew * 0.5;
    var sy = ey + eh * 0.5;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    var sealGrad = ctx.createRadialGradient(sx - 12, sy - 12, 6, sx, sy, 50);
    sealGrad.addColorStop(0, '#b5342e');
    sealGrad.addColorStop(0.65, '#7a1917');
    sealGrad.addColorStop(1, '#4c0b0a');
    ctx.beginPath();
    ctx.arc(sx, sy, 48, 0, Math.PI * 2);
    ctx.fillStyle = sealGrad;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255, 200, 182, 0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    // 3. Cream stationery letter card angled gently forward
    ctx.save();
    ctx.translate(W * 0.52, H * 0.62);
    ctx.rotate(-0.045);

    var cw = 760;
    // Measure message lines first so long notes stay comfortable inside the card
    var bodyFontSize = 27;
    ctx.font = bodyFontSize + 'px Georgia, "Palatino Linotype", "Book Antiqua", serif';
    var contentW = cw - 150;
    var lines = wrapLines(ctx, message, contentW);
    if (lines.length > 10) {
      bodyFontSize = 23;
      ctx.font = bodyFontSize + 'px Georgia, "Palatino Linotype", "Book Antiqua", serif';
      lines = wrapLines(ctx, message, contentW);
    }
    if (lines.length > 15) {
      bodyFontSize = 19;
      ctx.font = bodyFontSize + 'px Georgia, "Palatino Linotype", "Book Antiqua", serif';
      lines = wrapLines(ctx, message, contentW);
    }
    var lineH = Math.round(bodyFontSize * 1.58);
    var ch = Math.min(920, Math.max(700, 440 + lines.length * lineH));
    var cx = -cw / 2;
    var cy = -ch / 2;

    // Card drop shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
    ctx.shadowBlur = 54;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 28;

    // Parchment gradient
    var paper = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
    paper.addColorStop(0, '#fcf7ef');
    paper.addColorStop(0.55, '#f3e8d8');
    paper.addColorStop(1, '#e9d8c6');
    roundRectPath(ctx, cx, cy, cw, ch, 5);
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Double border frame
    ctx.strokeStyle = 'rgba(110, 74, 48, 0.36)';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx + 22, cy + 22, cw - 44, ch - 44);
    ctx.strokeStyle = 'rgba(110, 74, 48, 0.18)';
    ctx.lineWidth = 1.25;
    ctx.strokeRect(cx + 32, cy + 32, cw - 64, ch - 64);

    // Header kicker & title
    var padX = cx + 75;
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(110, 74, 48, 0.72)';
    ctx.font = '600 15px ui-monospace, "Cascadia Mono", Consolas, monospace';
    ctx.fillText(copy.kicker, padX, cy + 72);

    ctx.fillStyle = '#3a291d';
    ctx.font = '400 42px Georgia, "Palatino Linotype", "Book Antiqua", serif';
    ctx.fillText(copy.title, padX, cy + 100);

    // Top-right note number watermark
    ctx.save();
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(120, 82, 54, 0.24)';
    ctx.font = '300 78px Georgia, "Palatino Linotype", serif';
    ctx.fillText(num, cx + cw - 72, cy + 62);
    ctx.restore();

    // Subtle divider line with crimson dot
    var ruleY = cy + 164;
    ctx.strokeStyle = 'rgba(110, 74, 48, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, ruleY);
    ctx.lineTo(padX + 64, ruleY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(145, 58, 48, 0.72)';
    ctx.beginPath();
    ctx.arc(padX + 80, ruleY, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(110, 74, 48, 0.22)';
    ctx.beginPath();
    ctx.moveTo(padX + 96, ruleY);
    ctx.lineTo(cx + cw - 75, ruleY);
    ctx.stroke();

    // Greeting
    ctx.fillStyle = '#5c3a23';
    ctx.font = 'italic 38px "Segoe Script", "Snell Roundhand", "Brush Script MT", Georgia, serif';
    ctx.fillText(copy.greeting(owner), padX, cy + 194);

    // Message body
    ctx.fillStyle = '#3c2c20';
    ctx.font = bodyFontSize + 'px Georgia, "Palatino Linotype", "Book Antiqua", serif';
    var textY = cy + 262;
    var maxLines = Math.floor((ch - 410) / lineH);
    for (var l = 0; l < Math.min(lines.length, Math.max(1, maxLines)); l++) {
      var lineText = lines[l];
      if (l === maxLines - 1 && lines.length > maxLines) {
        lineText = lineText.replace(/\s+\S*$/, '') + '…';
      }
      ctx.fillText(lineText, padX, textY + l * lineH);
    }

    // Bottom signature
    var signBaseY = cy + ch - 138;
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(92, 58, 35, 0.74)';
    ctx.font = 'italic 22px Georgia, "Palatino Linotype", serif';
    ctx.fillText(copy.signLabel, cx + cw - 75, signBaseY);

    ctx.fillStyle = '#3a291d';
    ctx.font = '40px "Segoe Script", "Snell Roundhand", "Brush Script MT", Georgia, serif';
    ctx.fillText(sender, cx + cw - 75, signBaseY + 26);

    // Subtle footer line
    ctx.strokeStyle = 'rgba(110, 74, 48, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padX, cy + ch - 62);
    ctx.lineTo(cx + cw - 75, cy + ch - 62);
    ctx.stroke();

    ctx.font = '500 13px ui-monospace, "Cascadia Mono", Consolas, monospace';
    ctx.fillStyle = 'rgba(110, 74, 48, 0.5)';
    ctx.textAlign = 'left';
    ctx.fillText(copy.footerLeft.toUpperCase(), padX, cy + ch - 48);
    ctx.textAlign = 'right';
    ctx.fillText(copy.footerRight.toUpperCase(), cx + cw - 75, cy + ch - 48);

    ctx.restore();
    return canvas;
  }

  function downloadLetterImage(opts) {
    var canvas = renderLetterCanvas(opts);
    var fileName = '2027-note-' + pad2(opts.index || 1) + '-' + safeFilename(opts.senderName) + '.png';
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      }, 'image/png');
    } else {
      var a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }

  var activeCleanup = null;

  function openLetterModal(gift, options) {
    if (activeCleanup) activeCleanup();
    if (!gift) return;

    var opts = options || {};
    var lang = opts.lang === 'HI' ? 'HI' : 'EN';
    var copy = COPY[lang];
    var ownerName = opts.ownerName || 'Itznan';
    var index = opts.index || 1;
    var num = pad2(index);
    var onClose = typeof opts.onClose === 'function' ? opts.onClose : function () {};

    var backdrop = document.createElement('div');
    backdrop.className = 'nan-letter-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', copy.title);

    var stage = document.createElement('div');
    stage.className = 'nan-letter-stage';

    var env = document.createElement('div');
    env.className = 'nan-env';
    env.innerHTML =
      '<div class="nan-env-back"><div class="nan-env-inner"></div></div>' +
      '<div class="nan-env-flap"></div>' +
      '<div class="nan-env-pocket">' +
        '<div class="nan-env-left"></div>' +
        '<div class="nan-env-right"></div>' +
        '<div class="nan-env-bottom"></div>' +
      '</div>' +
      '<div class="nan-wax-seal">2027</div>';

    var card = document.createElement('article');
    card.className = 'nan-letter-card';
    var borderOuter = document.createElement('div');
    borderOuter.className = 'nan-letter-border-outer';
    var borderInner = document.createElement('div');
    borderInner.className = 'nan-letter-border-inner';

    var top = document.createElement('div');
    top.className = 'nan-letter-top';
    var topLeft = document.createElement('div');
    var kicker = document.createElement('p');
    kicker.className = 'nan-letter-kicker';
    kicker.textContent = copy.kicker;
    var title = document.createElement('h2');
    title.className = 'nan-letter-title';
    title.textContent = copy.title;
    topLeft.appendChild(kicker);
    topLeft.appendChild(title);
    var numEl = document.createElement('span');
    numEl.className = 'nan-letter-num';
    numEl.textContent = num;
    top.appendChild(topLeft);
    top.appendChild(numEl);

    var rule = document.createElement('div');
    rule.className = 'nan-letter-rule';
    var dot = document.createElement('span');
    dot.className = 'nan-letter-dot';
    rule.appendChild(dot);

    var greeting = document.createElement('p');
    greeting.className = 'nan-letter-greeting';
    greeting.textContent = copy.greeting(ownerName);

    var body = document.createElement('p');
    body.className = 'nan-letter-body';
    body.textContent = String(gift.message || '');

    var sign = document.createElement('div');
    sign.className = 'nan-letter-sign';
    var signLabel = document.createElement('p');
    signLabel.className = 'nan-letter-sign-label';
    signLabel.textContent = copy.signLabel;
    var senderEl = document.createElement('p');
    senderEl.className = 'nan-letter-sender';
    senderEl.textContent = String(gift.sender_name || 'Anonymous');
    sign.appendChild(signLabel);
    sign.appendChild(senderEl);

    var foot = document.createElement('div');
    foot.className = 'nan-letter-foot';
    var footL = document.createElement('span');
    footL.textContent = copy.footerLeft;
    var footR = document.createElement('span');
    footR.textContent = copy.footerRight;
    foot.appendChild(footL);
    foot.appendChild(footR);

    borderInner.appendChild(top);
    borderInner.appendChild(rule);
    borderInner.appendChild(greeting);
    borderInner.appendChild(body);
    borderInner.appendChild(sign);
    borderInner.appendChild(foot);
    borderOuter.appendChild(borderInner);
    card.appendChild(borderOuter);

    stage.appendChild(env);
    stage.appendChild(card);

    var hint = document.createElement('p');
    hint.className = 'nan-letter-hint';
    hint.textContent = copy.hint;

    var actions = document.createElement('div');
    actions.className = 'nan-letter-actions';

    var replayBtn = document.createElement('button');
    replayBtn.type = 'button';
    replayBtn.className = 'nan-letter-btn';
    replayBtn.innerHTML = ICONS.refresh + '<span>' + copy.replay + '</span>';

    var saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'nan-letter-btn is-primary';
    saveBtn.innerHTML = ICONS.imageDown + '<span>' + copy.save + '</span>';

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'nan-letter-btn';
    closeBtn.innerHTML = ICONS.close + '<span>' + copy.close + '</span>';

    actions.appendChild(replayBtn);
    actions.appendChild(saveBtn);
    actions.appendChild(closeBtn);

    backdrop.appendChild(stage);
    backdrop.appendChild(hint);
    backdrop.appendChild(actions);
    document.body.appendChild(backdrop);

    var timers = [];
    function clearTimers() {
      while (timers.length) window.clearTimeout(timers.pop());
    }

    function playSequence() {
      clearTimers();
      backdrop.classList.remove('is-open', 'is-reading');
      stage.classList.remove('is-env-behind');

      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        stage.classList.add('is-env-behind');
        backdrop.classList.add('is-open', 'is-reading');
        return;
      }

      timers.push(window.setTimeout(function () {
        backdrop.classList.add('is-open');
      }, 360));
      timers.push(window.setTimeout(function () {
        stage.classList.add('is-env-behind');
        backdrop.classList.add('is-reading');
      }, 1050));
    }

    function openNow() {
      clearTimers();
      backdrop.classList.add('is-open');
      timers.push(window.setTimeout(function () {
        stage.classList.add('is-env-behind');
        backdrop.classList.add('is-reading');
      }, 420));
    }

    function close() {
      if (activeCleanup !== cleanup) return;
      cleanup();
      onClose();
    }

    function onKey(e) {
      if (e.key === 'Escape') close();
    }

    function cleanup() {
      clearTimers();
      document.removeEventListener('keydown', onKey);
      backdrop.remove();
      activeCleanup = null;
    }

    activeCleanup = cleanup;

    env.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!backdrop.classList.contains('is-reading')) openNow();
    });
    card.addEventListener('click', function (e) { e.stopPropagation(); });
    backdrop.addEventListener('click', close);
    replayBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      playSequence();
    });
    saveBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      downloadLetterImage({
        senderName: gift.sender_name,
        message: gift.message,
        ownerName: ownerName,
        index: index,
        lang: lang,
      });
    });
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      close();
    });
    document.addEventListener('keydown', onKey);

    window.requestAnimationFrame(function () {
      backdrop.classList.add('is-visible');
      playSequence();
    });

    return cleanup;
  }

  window.__nanLetterModal = {
    open: openLetterModal,
    close: function () { if (activeCleanup) activeCleanup(); },
    renderCanvas: renderLetterCanvas,
    download: downloadLetterImage,
  };

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/2027/sw.js', { scope: '/2027/' }).catch(function () {});
    });
  }
})();
