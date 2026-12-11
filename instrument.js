(() => {
  const glyphs = {
    F: ['11111','10000','10000','11110','10000','10000','10000'],
    R: ['11110','10001','10001','11110','10100','10010','10001'],
    O: ['01110','10001','10001','10001','10001','10001','01110'],
    N: ['10001','11001','11001','10101','10011','10011','10001'],
    T: ['11111','00100','00100','00100','00100','00100','00100'],
    E: ['11111','10000','10000','11110','10000','10000','11111'],
    D: ['11100','10010','10001','10001','10001','10010','11100'],
    I: ['11111','00100','00100','00100','00100','00100','11111'],
    X: ['10001','10001','01010','00100','01010','10001','10001'],
    0: ['01110','10001','10011','10101','11001','10001','01110'],
    1: ['00100','01100','00100','00100','00100','00100','01110'],
    2: ['01110','10001','00001','00110','01000','10000','11111'],
    3: ['11110','00001','00001','01110','00001','00001','11110'],
    4: ['00010','00110','01010','10010','11111','00010','00010'],
    5: ['11111','10000','10000','11110','00001','10001','01110'],
    6: ['00110','01000','10000','11110','10001','10001','01110'],
    7: ['11111','00001','00010','00100','01000','01000','01000'],
    8: ['01110','10001','10001','01110','10001','10001','01110'],
    9: ['01110','10001','10001','01111','00001','00010','01100'],
  };

  function drawType(ctx, word, x, y, dx, dy, size, color) {
    ctx.fillStyle = color;
    [...word].forEach((letter, i) => {
      glyphs[letter].forEach((row, j) => {
        [...row].forEach((bit, column) => {
          if (bit === '1') ctx.fillRect(x + (i * 6 + column) * dx, y + j * dy, size, size);
        });
      });
    });
  }

  function setCanvas(canvas, width, height) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    return ctx;
  }

  const title = document.querySelector('#pixel-type');
  const text = setCanvas(title, 590, 176);
  if (text) {
    drawType(text, 'FRONTEND', 1, 1, 12.5, 12, 9.5, '#f6f4f1');
    drawType(text, 'INDEX', 1, 93, 12.5, 12, 9.5, '#f6f4f1');
  } else {
    title.hidden = true;
  }

  const dial = setCanvas(document.querySelector('#dial'), 450, 380);
  if (!dial) return;
  const centerX = 225;
  const centerY = 190;

  function arc(radius, from, to, color, width, rounded = false) {
    dial.strokeStyle = color;
    dial.lineWidth = width;
    dial.lineCap = rounded ? 'round' : 'butt';
    dial.beginPath();
    dial.arc(centerX, centerY, radius, from, to);
    dial.stroke();
  }

  function point(radius, angle, circle, color) {
    dial.fillStyle = color;
    dial.beginPath();
    dial.arc(centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle), circle, 0, Math.PI * 2);
    dial.fill();
  }

  function path(points, color) {
    dial.strokeStyle = color;
    dial.lineWidth = 1;
    dial.lineCap = 'butt';
    dial.beginPath();
    points.forEach(([x, y], i) => i ? dial.lineTo(x, y) : dial.moveTo(x, y));
    dial.stroke();
  }

  path([[36,190],[414,190]], '#292929');
  path([[225,45],[225,335]], '#292929');
  path([[46,95],[78,95],[99,116]], '#3d3d3d');
  path([[404,286],[372,286],[351,265]], '#3d3d3d');
  arc(138, 0, Math.PI * 2, '#353535', 1);
  arc(106, 0, Math.PI * 2, '#2d2d2d', 1);
  arc(88, 0, Math.PI * 2, '#353535', 1);

  for (let i = 0; i < 72; i += 1) {
    const angle = (i / 72 - .25) * Math.PI * 2;
    const major = i % 6 === 0;
    arc(128, angle - .012, angle + .012, major ? '#aaa7a4' : '#4e4e4e', major ? 8 : 4);
  }

  for (let i = 0; i < 60; i += 1) {
    const angle = i / 60 * Math.PI * 2;
    point(78, angle, i % 5 === 0 ? 1.55 : 1.1, i % 5 === 0 ? '#777' : '#383838');
  }

  arc(115, -Math.PI * .48, Math.PI * .01, '#eeeae6', 5, true);
  arc(115, Math.PI * .055, Math.PI * .16, '#eeeae6', 5, true);
  arc(115, Math.PI * .44, Math.PI * .85, '#555', 5, true);
  arc(115, Math.PI * .92, Math.PI * 1.30, '#c2bebb', 5, true);
  arc(95, -Math.PI * .3, Math.PI * .20, '#d71921', 4, true);
  arc(95, Math.PI * .66, Math.PI * 1.04, '#626262', 3, true);

  dial.fillStyle = '#111';
  dial.beginPath();
  dial.arc(centerX, centerY, 68, 0, Math.PI * 2);
  dial.fill();
  arc(68, 0, Math.PI * 2, '#3a3a3a', 1);
  const allCategories = [...window.resourceCategories, ...window.importedCollections.flatMap(({ categories }) => categories)];
  const total = String(allCategories.reduce((count, { items }) => count + items.length, 0));
  const glyphStep = Math.min(7.4, 102 / (total.length * 6 - 1));
  const glyphSize = glyphStep * .75;
  const labelWidth = (total.length * 6 - 2) * glyphStep + glyphSize;
  drawType(dial, total, centerX - labelWidth / 2, 159, glyphStep, 7, glyphSize, '#f6f4f1');
  dial.fillStyle = '#a4a09d';
  dial.font = '11px monospace';
  dial.textAlign = 'center';
  dial.fillText('L I N K S', centerX, 225);

  dial.shadowColor = '#d71921';
  dial.shadowBlur = 13;
  point(138, -Math.PI * .28, 6, '#d71921');
  dial.shadowBlur = 0;
  point(138, Math.PI * .68, 3, '#c4c0bd');
})();
