/* 电网选型：现场电压频率 → 目标电压频率 */
(function () {
  var C = window.__COUNTRIES__ || [];
  var CATS = window.__CATS__ || [];
  var srcSel = document.getElementById('srcSel');
  var dstSel = document.getElementById('dstSel');
  var out = document.getElementById('selOut');
  if (!srcSel || !dstSel || !out) return;

  function optList(sel, defIdx) {
    var common = ['中国', '美国', '日本', '韩国', '德国', '英国', '俄罗斯', '印度', '越南', '沙特阿拉伯', '阿联酋', '巴西', '澳大利亚', '墨西哥', '土耳其', '泰国'];
    sel.innerHTML = '';
    var g1 = document.createElement('optgroup'); g1.label = '常用国家 / 地区';
    var g2 = document.createElement('optgroup'); g2.label = '全部国家 / 地区';
    C.forEach(function (c, i) {
      var o = document.createElement('option');
      o.value = i;
      o.textContent = c.zh + '　' + c.v + 'V / ' + c.f + 'Hz';
      if (common.indexOf(c.zh) >= 0) g1.appendChild(o); else g2.appendChild(o);
    });
    sel.appendChild(g1); sel.appendChild(g2);
    sel.value = defIdx;
  }

  function freqs(c) { return String(c.f).split('/'); }
  function pickFreq(c, want) {
    var fs = freqs(c);
    for (var i = 0; i < fs.length; i++) if (fs[i] === want) return want;
    return fs[0];
  }

  function decide(s, d) {
    // 源侧：多频率（如日本）时默认 50Hz，除非目标只有 60Hz
    var sf = freqs(s).indexOf('50') >= 0 ? '50' : freqs(s)[0];
    if (freqs(s).length > 1 && freqs(d).indexOf('50') < 0) sf = '60';
    // 目标侧：优先与源侧同频率（只变压），否则取目标可用的另一频率（变频）
    var df;
    if (freqs(d).indexOf(sf) >= 0) df = sf;
    else df = freqs(d)[0];

    if (df === '400') return { slug: '400hz', tag: '400Hz 中频', reason: '目标为航空 400Hz 电网', note: '400Hz 中频电源输出 115V/200V、400Hz，可直接驱动机载设备与航空电机。' };
    if (df === '800') return { slug: '800hz', tag: '800Hz 中频', reason: '目标为 800Hz 特种电网', note: '800Hz 中频电源面向特种电机、军工与航空衍生负载。' };
    if (df === '1000') return { slug: '1000hz', tag: '1000Hz 中频', reason: '目标为 1000Hz 特种电网', note: '1000Hz 中频电源适用于 1kHz 特种变压器、高频电机与试验台。' };
    if (sf !== df) return {
      slug: '5060', tag: sf + '→' + df + 'Hz 变频',
      reason: sf + 'Hz 转 ' + df + 'Hz，需要变频（电压不同时同时变压）',
      note: '变频电源电压与频率可分别设定，同一台设备完成 ' + s.v + 'V/' + sf + 'Hz → ' + d.v + 'V/' + df + 'Hz 的转换。'
    };
    return {
      slug: 'vft', tag: '同频变压', reason: '频率相同（' + sf + 'Hz），仅电压不同，需要变压（可选带变频的机型）',
      note: '变频变压器可在变压的同时改变频率，适合 ' + s.v + 'V → ' + d.v + 'V 的设备配套，也为后续跨国搬迁留出余量。'
    };
  }

  function render() {
    var s = C[+srcSel.value], d = C[+dstSel.value];
    if (!s || !d) return;
    document.getElementById('srcHint').textContent = s.v + 'V · ' + s.f + 'Hz';
    document.getElementById('dstHint').textContent = d.v + 'V · ' + d.f + 'Hz';
    var r = decide(s, d);
    var cat = CATS.filter(function (x) { return x.s === r.slug; })[0];
    if (!cat) return;
    var ps = cat.p.slice(0, 3).map(function (p) {
      return '<a class="pill" href="' + p.u + '">' + p.t + '</a>';
    }).join('');
    out.innerHTML = '<div class="res">' +
      '<h3>推荐栏目：' + cat.zh + '<span class="tag">' + (r.tag || r.reason) + '</span></h3>' +
      '<p>' + r.note + '</p>' +
      '<p><b>容量估算：</b>S = P /(cosφ×η) × K。阻性负载 K 取 1.1，电机类取 1.3—1.5，整流类取 1.5。</p>' +
      '<p><b>常用机型：</b></p><div class="plist">' + ps + '</div>' +
      '<p style="margin-top:14px"><a class="btn" href="' + cat.s + '.html">查看 ' + cat.zh + ' 全部机型</a> ' +
      '<a class="btn ghost" href="contact.html">让工程师帮我核算容量</a></p></div>';
  }

  optList(srcSel, 0);
  var usIdx = 0; C.forEach(function (x, i) { if (x.zh === '美国') usIdx = i; });
  optList(dstSel, usIdx);
  srcSel.addEventListener('change', render);
  dstSel.addEventListener('change', render);
  render();

  document.querySelectorAll('.quick button').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.getAttribute('data-src'), c = b.getAttribute('data-dst');
      C.forEach(function (x, i) { if (x.zh === a) srcSel.value = i; });
      C.forEach(function (x, i) { if (x.zh === c) dstSel.value = i; });
      render();
      document.getElementById('selector').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
