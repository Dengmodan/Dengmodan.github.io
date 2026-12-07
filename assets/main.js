// 个人主页的全部脚本：主题切换和语言切换。所有语言的页面共用这一个文件。
// 它在 <head> 里同步加载，所以前面两部分会在页面显示之前执行。
(function () {
  var root = document.documentElement;
  var THEME_KEY = 'homepage:theme';
  var LANG_KEY = 'homepage:lang';

  // 浏览器不允许用本地存储时（比如隐私模式）不报错，只是不记住选择
  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch (e) {}
  }

  /* ---------- 主题：先按“上次选的”或系统设置定下深色/浅色 ---------- */
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  var metaColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme, remember) {
    root.setAttribute('data-theme', theme);
    if (metaColor) metaColor.setAttribute('content', theme === 'dark' ? '#262624' : '#faf9f5');
    if (remember) write(THEME_KEY, theme);
  }

  var savedTheme = read(THEME_KEY);
  applyTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (systemDark.matches ? 'dark' : 'light'), false);

  /* ---------- 语言：上次选过的语言如果不是当前页面的语言，就跳到那个版本 ---------- */
  // 每个页面的 <html> 上写着：data-lang 是本页的语言，data-lang-xx 是 xx 版的相对地址
  var pageLang = root.getAttribute('data-lang');
  var savedLang = read(LANG_KEY);
  var langPath = savedLang && root.getAttribute('data-lang-' + savedLang);

  if (langPath && savedLang !== pageLang) {
    location.replace(langPath + location.hash);
    return;
  }

  /* ---------- 页面显示后的交互 ---------- */
  function init() {
    root.classList.add('js');

    // 右上角：深色/浅色切换
    document.getElementById('theme-toggle').addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });

    // 没有手动选过主题时，跟着系统设置变
    function followSystem(e) {
      var saved = read(THEME_KEY);
      if (saved !== 'light' && saved !== 'dark') applyTheme(e.matches ? 'dark' : 'light', false);
    }
    if (systemDark.addEventListener) systemDark.addEventListener('change', followSystem);
    else if (systemDark.addListener) systemDark.addListener(followSystem);

    // 左上角：点语言链接时记住这个选择；正停在某个区块时，切过去后还停在同一个区块
    document.querySelectorAll('.lang a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        write(LANG_KEY, a.getAttribute('data-lang'));
        var plainClick = e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
        if (location.hash && plainClick) {
          e.preventDefault();
          location.href = a.getAttribute('href') + location.hash;
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
