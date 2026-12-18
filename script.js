    document.addEventListener('DOMContentLoaded', function () {
      // Helpers
      function safeNum(val) {
        var n = parseFloat(val);
        return (isNaN(n) || !isFinite(n) || n < 0) ? 0 : n;
      }

      function fmtKES(num) {
        var v = isNaN(num) ? 0 : num;
        return 'KES ' + v.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      function fmtPlain(num) {
        var v = isNaN(num) ? 0 : num;
        return v.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }

      var toastTimer = null;
      function showToast(msg) {
        var toast = document.getElementById('toast');
        var toastMsg = document.getElementById('toastMsg');
        if (!toast || !toastMsg) return;
        toastMsg.textContent = msg || 'Formula copied!';
        toast.classList.remove('hidden');
        toast.classList.add('flex');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
          toast.classList.add('hidden');
          toast.classList.remove('flex');
        }, 2500);
      }

      function copyText(text) {
        function fallbackCopy() {
          try {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('Formula copied!');
          } catch (e) {
            showToast('Copy failed. Please copy manually.');
          }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast('Formula copied!');
          }).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      }

      // Wire all copy buttons
      document.querySelectorAll('.copy-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var f = btn.getAttribute('data-formula') || '';
          copyText(f);
        });
      });

      // =========================================================
      // 0. FONT SETTINGS (A–Y List, Search, Preview, Persistence)
      // =========================================================
      var FONT_KEY = 'kra_acacia_font_2026';
      var fontGroups = [
        { letter: 'A', fonts: [
          { name: 'Aptos', stack: "'Aptos', 'Calibri', 'Segoe UI', sans-serif" },
          { name: 'Arial', stack: "'Arial', 'Helvetica Neue', sans-serif" },
          { name: 'Arial Black', stack: "'Arial Black', 'Arial', sans-serif" }
        ]},
        { letter: 'B', fonts: [
          { name: 'Bahnschrift', stack: "'Bahnschrift', 'DIN Alternate', 'Segoe UI', sans-serif" },
          { name: 'Baskerville', stack: "'Baskerville', 'Georgia', serif" },
          { name: 'Book Antiqua', stack: "'Book Antiqua', 'Palatino Linotype', Georgia, serif" }
        ]},
        { letter: 'C', fonts: [
          { name: 'Calibri', stack: "'Calibri', 'Segoe UI', 'Arial', sans-serif" },
          { name: 'Cambria', stack: "'Cambria', 'Georgia', serif" },
          { name: 'Century Gothic', stack: "'Century Gothic', 'Futura', 'Arial', sans-serif" }
        ]},
        { letter: 'D', fonts: [
          { name: 'Dubai', stack: "'Dubai', 'Segoe UI', 'Arial', sans-serif" }
        ]},
        { letter: 'E', fonts: [
          { name: 'Ebrima', stack: "'Ebrima', 'Segoe UI', sans-serif" },
          { name: 'Elephant', stack: "'Elephant', 'Georgia', serif" },
          { name: 'Engravers MT', stack: "'Engravers MT', 'Times New Roman', serif" }
        ]},
        { letter: 'F', fonts: [
          { name: 'Forte', stack: "'Forte', 'Comic Sans MS', cursive" },
          { name: 'Franklin Gothic', stack: "'Franklin Gothic Medium', 'Franklin Gothic', 'Arial Narrow', sans-serif" },
          { name: 'Freestyle Script', stack: "'Freestyle Script', cursive" }
        ]},
        { letter: 'G', fonts: [
          { name: 'Garamond', stack: "'Garamond', 'EB Garamond', Georgia, serif" },
          { name: 'Georgia', stack: "'Georgia', 'Times New Roman', serif" },
          { name: 'Gill Sans MT', stack: "'Gill Sans MT', 'Gill Sans', 'Calibri', sans-serif" }
        ]},
        { letter: 'H', fonts: [
          { name: 'Haettenschweiler', stack: "'Haettenschweiler', 'Impact', 'Arial Narrow', sans-serif" },
          { name: 'Helvetica', stack: "'Helvetica', 'Helvetica Neue', 'Arial', sans-serif" },
          { name: 'High Tower Text', stack: "'High Tower Text', 'Georgia', serif" }
        ]},
        { letter: 'I', fonts: [
          { name: 'Impact', stack: "'Impact', 'Arial Black', sans-serif" },
          { name: 'Ink Free', stack: "'Ink Free', 'Segoe Print', cursive" },
          { name: 'Inter', stack: "'Inter', system-ui, -apple-system, sans-serif" }
        ]},
        { letter: 'J', fonts: [
          { name: 'Javanese Text', stack: "'Javanese Text', 'Georgia', serif" },
          { name: 'Jokerman', stack: "'Jokerman', fantasy" },
          { name: 'Juice ITC', stack: "'Juice ITC', 'Comic Sans MS', cursive" }
        ]},
        { letter: 'K', fonts: [
          { name: 'Kristen ITC', stack: "'Kristen ITC', 'Comic Sans MS', cursive" },
          { name: 'Kunstler Script', stack: "'Kunstler Script', cursive" }
        ]},
        { letter: 'L', fonts: [
          { name: 'Lato', stack: "'Lato', 'Helvetica Neue', Arial, sans-serif" },
          { name: 'Lucida Console', stack: "'Lucida Console', 'Courier New', monospace" },
          { name: 'Lucida Sans', stack: "'Lucida Sans', 'Lucida Sans Unicode', 'Verdana', sans-serif" }
        ]},
        { letter: 'M', fonts: [
          { name: 'Merriweather', stack: "'Merriweather', Georgia, serif" },
          { name: 'Microsoft Sans Serif', stack: "'Microsoft Sans Serif', 'Arial', sans-serif" },
          { name: 'Montserrat', stack: "'Montserrat', 'Helvetica Neue', sans-serif" }
        ]},
        { letter: 'N', fonts: [
          { name: 'Noto Sans', stack: "'Noto Sans', 'Arial', sans-serif" },
          { name: 'Noto Serif', stack: "'Noto Serif', Georgia, serif" },
          { name: 'Nunito', stack: "'Nunito', 'Quicksand', sans-serif" }
        ]},
        { letter: 'O', fonts: [
          { name: 'OCR A Extended', stack: "'OCR A Extended', 'Courier New', monospace" },
          { name: 'Old English Text MT', stack: "'Old English Text MT', 'Times New Roman', serif" },
          { name: 'Open Sans', stack: "'Open Sans', 'Helvetica Neue', Arial, sans-serif" }
        ]},
        { letter: 'P', fonts: [
          { name: 'Palatino Linotype', stack: "'Palatino Linotype', 'Book Antiqua', Palatino, serif" },
          { name: 'Playfair Display', stack: "'Playfair Display', Georgia, serif" },
          { name: 'Poppins', stack: "'Poppins', 'Inter', sans-serif" }
        ]},
        { letter: 'Q', fonts: [
          { name: 'Quicksand', stack: "'Quicksand', 'Nunito', sans-serif" }
        ]},
        { letter: 'R', fonts: [
          { name: 'Roboto', stack: "'Roboto', 'Helvetica Neue', Arial, sans-serif" },
          { name: 'Roboto Mono', stack: "'Roboto Mono', 'Courier New', monospace" },
          { name: 'Rockwell', stack: "'Rockwell', 'Courier Bold', Georgia, serif" }
        ]},
        { letter: 'S', fonts: [
          { name: 'Segoe UI', stack: "'Segoe UI', 'Inter', Tahoma, sans-serif" },
          { name: 'Sitka', stack: "'Sitka Text', 'Sitka', Georgia, serif" },
          { name: 'Stencil', stack: "'Stencil', 'Impact', fantasy" }
        ]},
        { letter: 'T', fonts: [
          { name: 'Tahoma', stack: "'Tahoma', 'Geneva', sans-serif" },
          { name: 'Times New Roman', stack: "'Times New Roman', Times, serif" },
          { name: 'Trebuchet MS', stack: "'Trebuchet MS', 'Helvetica', sans-serif" }
        ]},
        { letter: 'V', fonts: [
          { name: 'Verdana', stack: "'Verdana', 'Geneva', sans-serif" },
          { name: 'Viner Hand ITC', stack: "'Viner Hand ITC', cursive" },
          { name: 'Vivaldi', stack: "'Vivaldi', cursive" }
        ]},
        { letter: 'W', fonts: [
          { name: 'Wide Latin', stack: "'Wide Latin', 'Arial Black', serif" },
          { name: 'Wingdings', stack: "'Wingdings', 'Zapf Dingbats', sans-serif" }
        ]},
        { letter: 'Y', fonts: [
          { name: 'Yu Gothic', stack: "'Yu Gothic', 'Meiryo', sans-serif" }
        ]}
      ];

      var fontMap = {};
      fontGroups.forEach(function (g) {
        g.fonts.forEach(function (f) { fontMap[f.name] = f.stack; });
      });

      var fontModal = document.getElementById('fontModal');
      var fontSelect = document.getElementById('fontSelect');
      var fontSearchInput = document.getElementById('fontSearchInput');
      var fontCountBadge = document.getElementById('fontCountBadge');
      var fontPreviewBox = document.getElementById('fontPreviewBox');
      var previewFontName = document.getElementById('previewFontName');
      var sidebarFontLabel = document.getElementById('sidebarFontLabel');
      var fontGlobalToggle = document.getElementById('fontGlobalToggle');
      var currentFontName = 'Inter';

      function renderFontOptions(filter) {
        var q = (filter || '').trim().toLowerCase();
        fontSelect.innerHTML = '';
        var total = 0;

        fontGroups.forEach(function (g) {
          var matches = g.fonts.filter(function (f) {
            return !q || f.name.toLowerCase().indexOf(q) !== -1;
          });
          if (matches.length > 0) {
            var og = document.createElement('optgroup');
            og.label = g.letter;
            matches.forEach(function (f) {
              var opt = document.createElement('option');
              opt.value = f.name;
              opt.textContent = f.name;
              opt.style.fontFamily = f.stack;
              if (f.name === currentFontName) opt.selected = true;
              og.appendChild(opt);
              total++;
            });
            fontSelect.appendChild(og);
          }
        });

        fontCountBadge.textContent = total + (total === 1 ? ' font' : ' fonts');
      }

      function applyFont(fontName, showNotification) {
        var validName = fontMap[fontName] ? fontName : 'Inter';
        var stack = fontMap[validName];
        currentFontName = validName;

        document.documentElement.style.setProperty('--app-font', stack);
        fontPreviewBox.style.fontFamily = stack;
        previewFontName.textContent = validName;
        sidebarFontLabel.textContent = 'Font: ' + validName;

        if (fontGlobalToggle.checked) {
          document.body.classList.add('app-font-global');
        } else {
          document.body.classList.remove('app-font-global');
        }

        try {
          localStorage.setItem(FONT_KEY, JSON.stringify({
            name: validName,
            global: fontGlobalToggle.checked
          }));
        } catch (err) {
          // Ignore storage errors
        }

        if (showNotification) {
          showToast('Font changed to ' + validName);
        }
      }

      function openFontModal() {
        renderFontOptions(fontSearchInput.value);
        fontModal.classList.remove('hidden');
        fontModal.classList.add('flex');
      }

      function closeFontModal() {
        fontModal.classList.add('hidden');
        fontModal.classList.remove('flex');
      }

      document.getElementById('openFontSettingsBtn').addEventListener('click', openFontModal);
      document.getElementById('mobileFontBtn').addEventListener('click', openFontModal);
      document.getElementById('closeFontModalBtn').addEventListener('click', closeFontModal);
      document.getElementById('doneFontBtn').addEventListener('click', closeFontModal);
      fontModal.addEventListener('click', function (e) {
        if (e.target === fontModal) closeFontModal();
      });

      fontSearchInput.addEventListener('input', function () {
        renderFontOptions(fontSearchInput.value);
      });

      fontSelect.addEventListener('change', function () {
        if (fontSelect.value) {
          applyFont(fontSelect.value, true);
        }
      });

      fontGlobalToggle.addEventListener('change', function () {
        applyFont(currentFontName, false);
        showToast(fontGlobalToggle.checked ? 'Font applied globally' : 'Global input override paused');
      });

      document.getElementById('resetFontBtn').addEventListener('click', function () {
        fontSearchInput.value = '';
        fontGlobalToggle.checked = true;
        applyFont('Inter', false);
        renderFontOptions('');
        showToast('Font reset to default (Inter)');
      });

      // Load saved font from localStorage
      try {
        var savedFontRaw = localStorage.getItem(FONT_KEY);
        if (savedFontRaw) {
          var savedFontObj = JSON.parse(savedFontRaw);
          if (savedFontObj && savedFontObj.name && fontMap[savedFontObj.name]) {
            fontGlobalToggle.checked = savedFontObj.global !== false;
            currentFontName = savedFontObj.name;
          }
        }
      } catch (err) {
        // Ignore parse/storage errors
      }
      renderFontOptions('');
      applyFont(currentFontName, false);

      // =========================================================
      // 1. LOGIN GATE & SESSION PERSISTENCE
      // =========================================================
      var SESSION_KEY = 'kra_acacia_session_2026';
      var loginGate = document.getElementById('loginGate');
      var loginCard = document.getElementById('loginCard');
      var loginForm = document.getElementById('loginForm');
      var loginError = document.getElementById('loginError');
      var loginEmail = document.getElementById('loginEmail');
      var loginCompany = document.getElementById('loginCompany');
      var loginPassword = document.getElementById('loginPassword');
      var loginRole = document.getElementById('loginRole');
      var loginRemember = document.getElementById('loginRemember');
      var quickDemoBtn = document.getElementById('quickDemoBtn');
      var loginCloseBtn = document.getElementById('loginCloseBtn');
      var forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
      var signOutBtn = document.getElementById('signOutBtn');

      function applyUserToSidebar(user) {
        if (!user) return;
        document.getElementById('sidebarCompany').textContent = user.company || 'Tech Guru Limited';
        document.getElementById('sidebarEmail').textContent = user.email || 'adminacaciabooks@gmail.com';
        document.getElementById('sidebarRoleBadge').textContent = user.role || 'Admin';
      }

      function hideLoginGate() {
        loginGate.classList.add('opacity-0', 'pointer-events-none');
        setTimeout(function () {
          loginGate.classList.add('hidden');
        }, 300);
      }

      function showLoginGate() {
        loginGate.classList.remove('hidden');
        void loginGate.offsetWidth;
        loginGate.classList.remove('opacity-0', 'pointer-events-none');
      }

      // ---- Cloud: same Supabase project / login as Sweet Flowers + learn-to-code ----
      var origSetItem = Storage.prototype.setItem;   // untouched setter (does not trigger sync)
      var CLOUD_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      var USERS_KEY = 'ledger_users_v1';
      var cloudReady = function () { return typeof AcaciaCloud !== 'undefined'; };
      var cloudDataKey = function (cid) { return 'ledger_cloud_v1_' + cid; };
      // what gets saved to the cloud: schedule progress, module notes and posted journal entries
      var SYNC_FIELDS = { 'kenya-accountant-progress': 'schedule', 'ledger-module-notes-v1': 'notes', 'ledger-journal-v1': 'journal' };
      var SYNC_KEYS = Object.keys(SYNC_FIELDS);
      var cloudUser = null;
      var loginMode = 'login';

      function buildBlob() {
        var o = {};
        SYNC_KEYS.forEach(function (k) {
          try { var v = JSON.parse(localStorage.getItem(k) || 'null'); if (v != null) o[SYNC_FIELDS[k]] = v; } catch (e) {}
        });
        return JSON.stringify(o);
      }
      function pushCloud() {
        if (!cloudUser || !CLOUD_ID_RE.test(cloudUser.companyId || '')) return;
        try { localStorage.setItem(cloudDataKey(cloudUser.companyId), buildBlob()); } catch (e) {}
      }
      if (cloudReady()) {
        AcaciaCloud.init({ app: 'ledger', dataKey: cloudDataKey });
        var cloudSetItem = Storage.prototype.setItem;   // the cloud layer's wrapper
        Storage.prototype.setItem = function (k) {
          cloudSetItem.apply(this, arguments);
          if (this === window.localStorage && SYNC_KEYS.indexOf(k) > -1) pushCloud();
        };
        AcaciaCloud.onRemote(
          function () {   // a newer cloud copy arrived: write it into the keys the app reads
            if (!cloudUser) return;
            try {
              var d = JSON.parse(localStorage.getItem(cloudDataKey(cloudUser.companyId)) || 'null') || {};
              SYNC_KEYS.forEach(function (k) { if (d[SYNC_FIELDS[k]] != null) origSetItem.call(localStorage, k, JSON.stringify(d[SYNC_FIELDS[k]])); });
            } catch (e) {}
          },
          function () { location.reload(); }   // runs only when you are not typing in a field
        );
      }

      async function startCloud(user) {
        if (!cloudReady() || !user || !CLOUD_ID_RE.test(user.companyId || '')) return 'local';
        cloudUser = user;
        // first time this browser meets this account: offer its existing progress to the merge instead of being replaced by the cloud copy
        var ck = cloudDataKey(user.companyId), seed = buildBlob();
        if (localStorage.getItem(ck) == null && seed !== '{}') {
          origSetItem.call(localStorage, ck, seed);
          origSetItem.call(localStorage, 'acx_dirty_ledger_' + user.companyId, '1');
        }
        return AcaciaCloud.start(user);
      }

      function setLoginMode(m) {
        loginMode = m;
        var signup = m === 'signup';
        document.getElementById('loginTitle').textContent = signup ? 'Create account' : 'Login';
        document.getElementById('loginSubmitLabel').textContent = signup ? 'Create account' : 'Login';
        document.getElementById('loginToggleText').textContent = signup ? 'Already have a login?' : 'New here?';
        document.getElementById('loginModeBtn').textContent = signup ? 'Login' : 'Create account';
        document.getElementById('loginNameWrap').classList.toggle('hidden', !signup);
        loginError.classList.add('hidden');
      }
      function loginFail(msg) { loginError.textContent = msg; loginError.classList.remove('hidden'); }

      function completeLogin(email, company, role, remember, extra) {
        var user = Object.assign({ email: email, company: company, role: role, ts: Date.now() }, extra || {});
        try {
          localStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_KEY);
          if (remember) {
            localStorage.setItem(SESSION_KEY, JSON.stringify(user));
          } else {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
          }
        } catch (err) {
          // Ignore storage restrictions
        }
        applyUserToSidebar(user);
        loginError.classList.add('hidden');
        hideLoginGate();
        showToast('Welcome back, ' + (user.name || company) + '!');
      }

      // Check existing saved session
      try {
        var savedRaw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
        if (savedRaw) {
          var savedUser = JSON.parse(savedRaw);
          if (savedUser && savedUser.email) {
            applyUserToSidebar(savedUser);
            loginGate.classList.add('hidden', 'opacity-0', 'pointer-events-none');
            if (savedUser.companyId) {
              startCloud(savedUser).then(function (st) {
                if (String(st).indexOf('blocked:') === 0) { showLoginGate(); loginFail(st.slice(8)); }
              });
            }
          }
        }
      } catch (err) {
        // Ignore parse/storage errors
      }

      document.getElementById('loginModeBtn').addEventListener('click', function () {
        setLoginMode(loginMode === 'login' ? 'signup' : 'login');
      });

      loginForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        var email = (loginEmail.value || '').trim().toLowerCase();
        var company = (loginCompany.value || '').trim();
        var password = loginPassword.value || '';
        var role = loginRole.value || 'Admin';
        var remember = loginRemember.checked;
        var name = ((document.getElementById('loginName') || {}).value || '').trim();

        if (!email || !company) { loginFail('Please enter both your email and company name.'); return; }
        if (!password) { loginFail('Please enter your password.'); loginPassword.focus(); return; }
        if (!cloudReady()) { loginFail('The cloud script did not load. Check your connection and reload.'); return; }
        if (loginMode === 'signup' && password.length < 6) { loginFail('Use a password of at least 6 characters.'); return; }

        var btn = loginForm.querySelector('button[type="submit"]'), label = document.getElementById('loginSubmitLabel'), old = label.textContent;
        btn.disabled = true; label.textContent = 'Please wait…';
        try {
          var user = null;
          if (loginMode === 'signup') {
            try {
              var r = await AcaciaCloud.register({ company: company, name: name || company, email: email, password: password });
              user = { name: name || company, email: email, role: role, companyId: r.companyId, company: company };
              AcaciaCloud.cacheUser(USERS_KEY, { companyId: r.companyId, company: company, name: user.name, email: email, role: role, passwordHash: r.passwordHash, passwordSalt: r.passwordSalt });
            } catch (err) {
              loginFail(err.code === 'exists' ? 'That email already has a login (maybe from Sweet Flowers or learn-to-code). Use Login with the same password.' : (err.message || 'Could not create the account.'));
              return;
            }
          } else {
            try {
              var u = await AcaciaCloud.signIn(email, password);
              if (u) {
                user = { name: u.name, email: u.email, role: role, companyId: u.companyId, company: company };
                AcaciaCloud.cacheUser(USERS_KEY, { companyId: u.companyId, company: company, name: u.name, email: u.email, role: role, passwordHash: u.passwordHash, passwordSalt: u.passwordSalt });
              }
            } catch (err) {
              if (err.code === 'blocked') { loginFail(err.message); return; }   // offline: fall through to this device's saved login
            }
            if (!user) {
              var list = []; try { list = JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); } catch (x) {}
              for (var i = 0; i < list.length; i++) {
                if (list[i].email === email && await AcaciaCloud.verifyLocal(list[i], password)) { user = { name: list[i].name, email: email, role: role, companyId: list[i].companyId, company: company }; break; }
              }
            }
            if (!user) { loginFail('Invalid email or password. Use the same login as Sweet Flowers, or create an account.'); return; }
          }
          if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
          var before = buildBlob();
          var st = await startCloud(user);
          if (String(st).indexOf('blocked:') === 0) { loginFail(st.slice(8)); return; }
          completeLogin(email, company, role, remember, { name: user.name, companyId: user.companyId });
          loginPassword.value = '';
          if (st === 'ok' && buildBlob() !== before) { showToast('Synced from your account'); setTimeout(function () { location.reload(); }, 600); }
          else showToast(st === 'ok' ? 'Synced to your account' : 'Offline: saved on this device only');
        } finally {
          btn.disabled = false; label.textContent = old;
        }
      });

      quickDemoBtn.addEventListener('click', function () {
        var email = (loginEmail.value || '').trim() || 'adminacaciabooks@gmail.com';
        var company = (loginCompany.value || '').trim() || 'Tech Guru Limited';
        var role = loginRole.value || 'Admin';
        loginPassword.value = 'demo1234';
        completeLogin(email, company, role, loginRemember.checked);   // demo: this device only, no cloud sync
      });

      loginCloseBtn.addEventListener('click', function () {
        loginCard.classList.remove('shake-anim');
        void loginCard.offsetWidth;
        loginCard.classList.add('shake-anim');
        showToast('Please sign in to access the dashboard.');
      });

      forgotPasswordBtn.addEventListener('click', function () {
        showToast('Password reset link sent to your email.');
      });

      signOutBtn.addEventListener('click', function () {
        try { if (cloudReady()) AcaciaCloud.stop(); cloudUser = null; } catch (err) {}
        try {
          localStorage.removeItem(SESSION_KEY);
          sessionStorage.removeItem(SESSION_KEY);
        } catch (err) {
          // Ignore storage errors
        }
        loginPassword.value = '';
        closeSidebar();
        showLoginGate();
        showToast('Signed out successfully.');
      });

      // =========================================================
      // 2. SIDEBAR NAVIGATION & MOBILE DRAWER
      // =========================================================
      var sidebar = document.getElementById('sidebar');
      var sidebarBackdrop = document.getElementById('sidebarBackdrop');
      var mobileModuleTitle = document.getElementById('mobileModuleTitle');
      var moduleTitles = {
        payroll: '1. Payroll & PAYE (2026)',
        cit: '2. Corporate Tax (CIT)',
        other: '3. Other KRA Taxes',
        ratios: '4. Accounting Ratios Lab',
        deadlines: '5. KRA Deadlines',
        quiz: '6. Quick Quiz',
        itax: '7. iTax Portal Guide',
        loan: '8. Loan Calculator',
        journal: '9. Journal Entry Form',
        schedule: '10. 8-Week Study Schedule',
        progress: '11. My Progress & Notes',
        bookkeeping: '12. Bookkeeping Fundamentals',
        systems: '13. Kenya Systems',
        formulas: '14. 30 Excel Formulas',
        advanced: '15. Advanced Excel',
        projects: '16. Excel Projects (Live Demos)',
        career: '17. Career Roadmap',
        resources: '18. Resources'
      };

      function openSidebar() {
        sidebar.classList.remove('-translate-x-full');
        sidebarBackdrop.classList.remove('hidden');
      }

      function closeSidebar() {
        sidebar.classList.add('-translate-x-full');
        sidebarBackdrop.classList.add('hidden');
      }

      document.getElementById('openSidebarBtn').addEventListener('click', openSidebar);
      document.getElementById('closeSidebarBtn').addEventListener('click', closeSidebar);
      sidebarBackdrop.addEventListener('click', closeSidebar);

      document.querySelectorAll('.nav-item').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-module');
          document.querySelectorAll('.nav-item').forEach(function (item) {
            item.classList.remove('active', 'bg-excel-600', 'text-white', 'font-semibold', 'shadow-md', 'shadow-excel-600/25');
            item.classList.add('text-slate-300', 'font-medium');
            var num = item.querySelector('.nav-num');
            if (num) {
              num.classList.remove('bg-white/20', 'text-white');
              num.classList.add('bg-slate-800', 'text-slate-400');
            }
          });
          btn.classList.add('active', 'bg-excel-600', 'text-white', 'font-semibold', 'shadow-md', 'shadow-excel-600/25');
          btn.classList.remove('text-slate-300', 'font-medium');
          var activeNum = btn.querySelector('.nav-num');
          if (activeNum) {
            activeNum.classList.add('bg-white/20', 'text-white');
            activeNum.classList.remove('bg-slate-800', 'text-slate-400');
          }

          document.querySelectorAll('.module-panel').forEach(function (panel) {
            panel.classList.add('hidden');
          });
          var activePanel = document.getElementById('module-' + target);
          if (activePanel) activePanel.classList.remove('hidden');
          if (mobileModuleTitle && moduleTitles[target]) {
            mobileModuleTitle.textContent = moduleTitles[target];
          }
          closeSidebar();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });

      // =========================================================
      // 3. MODULE 1: PAYROLL & PAYE (2026)
      // =========================================================
      var grossSalaryInput = document.getElementById('grossSalary');
      var reliefCheckbox = document.getElementById('applyPersonalRelief');

      function calcPayroll() {
        if (!grossSalaryInput || !reliefCheckbox) return;
        var gross = safeNum(grossSalaryInput.value);
        var applyRelief = reliefCheckbox.checked;

        // NSSF Year 4: Tier I up to 9,000, Tier II 9,001 to 108,000
        var nssf1 = Math.min(gross, 9000) * 0.06;
        var nssf2 = Math.max(0, Math.min(gross, 108000) - 9000) * 0.06;
        var nssfTotal = nssf1 + nssf2;

        // SHIF: 2.75% of gross, min 300 (if gross > 0)
        var shif = gross > 0 ? Math.max(300, gross * 0.0275) : 0;

        // AHL: 1.5% employee + 1.5% employer
        var ahl = gross * 0.015;
        var nita = gross > 0 ? 50 : 0;

        // Taxable Pay
        var taxable = Math.max(0, gross - nssfTotal - shif - ahl);

        // 2026 PAYE Bands
        var grossPaye = 0;
        var rem = taxable;
        var b1 = Math.min(rem, 24000); grossPaye += b1 * 0.10; rem -= b1;
        var b2 = Math.min(rem, 8333);  grossPaye += b2 * 0.25; rem -= b2;
        var b3 = Math.min(rem, 467667); grossPaye += b3 * 0.30; rem -= b3;
        var b4 = Math.min(rem, 300000); grossPaye += b4 * 0.325; rem -= b4;
        if (rem > 0) grossPaye += rem * 0.35;

        var relief = (applyRelief && gross > 0) ? 2400 : 0;
        var netPaye = Math.max(0, grossPaye - relief);
        var netPay = Math.max(0, gross - nssfTotal - shif - ahl - netPaye);
        var employerExtra = nssfTotal + ahl + nita;
        var employerCost = gross + employerExtra;

        function setText(id, val) {
          var el = document.getElementById(id);
          if (el) el.textContent = val;
        }

        setText('outNetPay', fmtKES(netPay));
        setText('outEmployerCost', fmtKES(employerCost));
        setText('rowGross', fmtPlain(gross));
        setText('rowNssf1', fmtPlain(nssf1));
        setText('rowNssf2', fmtPlain(nssf2));
        setText('rowNssfTotal', '- ' + fmtPlain(nssfTotal));
        setText('rowShif', '- ' + fmtPlain(shif));
        setText('rowAhl', '- ' + fmtPlain(ahl));
        setText('rowTaxable', fmtPlain(taxable));
        setText('rowGrossPaye', fmtPlain(grossPaye));
        setText('rowRelief', '- ' + fmtPlain(relief));
        setText('rowNetPaye', '- ' + fmtPlain(netPaye));
        setText('rowEmployerExtra', fmtPlain(employerExtra));
      }

      grossSalaryInput.addEventListener('input', calcPayroll);
      reliefCheckbox.addEventListener('change', calcPayroll);
      document.querySelectorAll('.preset-salary').forEach(function (btn) {
        btn.addEventListener('click', function () {
          grossSalaryInput.value = btn.getAttribute('data-salary');
          calcPayroll();
        });
      });

      // =========================================================
      // 4. MODULE 2: CORPORATE TAX (CIT)
      // =========================================================
      function calcCit() {
        var rate = safeNum(document.getElementById('citEntity').value);
        var profit = safeNum(document.getElementById('citProfit').value);
        var addbacks = safeNum(document.getElementById('citAddbacks').value);
        var allowances = safeNum(document.getElementById('citAllowances').value);
        var credits = safeNum(document.getElementById('citCredits').value);

        var taxable = Math.max(0, profit + addbacks - allowances);
        var grossTax = taxable * rate;
        var balance = grossTax - credits;
        var inst = grossTax * 0.25;

        document.getElementById('citRateLabel').textContent = (rate * 100).toFixed(rate === 0.375 ? 1 : 0) + '%';
        document.getElementById('citTaxableOut').textContent = fmtKES(taxable);
        document.getElementById('citGrossOut').textContent = fmtKES(grossTax);
        document.getElementById('citCreditsOut').textContent = '- ' + fmtKES(credits);
        document.getElementById('citBalanceOut').textContent = fmtKES(balance);
        document.getElementById('instQ1').textContent = fmtPlain(inst);
        document.getElementById('instQ2').textContent = fmtPlain(inst);
        document.getElementById('instQ3').textContent = fmtPlain(inst);
        document.getElementById('instQ4').textContent = fmtPlain(inst);
      }

      ['citEntity', 'citProfit', 'citAddbacks', 'citAllowances', 'citCredits'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', calcCit);
        document.getElementById(id).addEventListener('change', calcCit);
      });

      // =========================================================
      // 5. MODULE 3: OTHER KRA TAXES
      // =========================================================
      function calcOtherTaxes() {
        // VAT
        var vatAmt = safeNum(document.getElementById('vatAmount').value);
        var vatRate = safeNum(document.getElementById('vatRate').value);
        var vatMode = document.getElementById('vatMode').value;
        var net = 0, tax = 0, gross = 0;
        if (vatMode === 'excl') {
          net = vatAmt; tax = net * vatRate; gross = net + tax;
        } else {
          gross = vatAmt; net = gross / (1 + vatRate); tax = gross - net;
        }
        document.getElementById('vatNetOut').textContent = fmtPlain(net);
        document.getElementById('vatTaxOut').textContent = fmtPlain(tax);
        document.getElementById('vatGrossOut').textContent = fmtPlain(gross);

        // TOT
        var tot = safeNum(document.getElementById('totSales').value) * 0.015;
        document.getElementById('totOut').textContent = fmtKES(tot);

        // MRI
        var mri = safeNum(document.getElementById('mriRent').value) * 0.075;
        document.getElementById('mriOut').textContent = fmtKES(mri);

        // WHT
        var wht = safeNum(document.getElementById('whtAmount').value) * safeNum(document.getElementById('whtRate').value);
        document.getElementById('whtOut').textContent = fmtKES(wht);

        // CGT
        var cgtSale = safeNum(document.getElementById('cgtSale').value);
        var cgtCost = safeNum(document.getElementById('cgtCost').value);
        var cgt = Math.max(0, cgtSale - cgtCost) * 0.15;
        document.getElementById('cgtOut').textContent = fmtKES(cgt);

        // Stamp Duty & DAT
        var stamp = safeNum(document.getElementById('stampValue').value) * safeNum(document.getElementById('stampRate').value);
        document.getElementById('stampOut').textContent = fmtKES(stamp);
      }

      ['vatAmount', 'vatRate', 'vatMode', 'totSales', 'mriRent', 'whtAmount', 'whtRate', 'cgtSale', 'cgtCost', 'stampValue', 'stampRate'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', calcOtherTaxes);
        document.getElementById(id).addEventListener('change', calcOtherTaxes);
      });

      // =========================================================
      // 6. MODULE 4: ACCOUNTING RATIOS LAB
      // =========================================================
      function calcRatios() {
        var ca = safeNum(document.getElementById('rCurrentAssets').value);
        var inv = safeNum(document.getElementById('rInventory').value);
        var cl = safeNum(document.getElementById('rCurrentLiab').value);
        var rev = safeNum(document.getElementById('rRevenue').value);
        var cogs = safeNum(document.getElementById('rCogs').value);
        var ni = safeNum(document.getElementById('rNetIncome').value);
        var eq = safeNum(document.getElementById('rEquity').value);
        var debt = safeNum(document.getElementById('rDebt').value);

        document.getElementById('ratioCurrent').textContent = (cl > 0 ? (ca / cl) : 0).toFixed(2) + 'x';
        document.getElementById('ratioQuick').textContent = (cl > 0 ? ((ca - inv) / cl) : 0).toFixed(2) + 'x';
        document.getElementById('ratioGross').textContent = (rev > 0 ? ((rev - cogs) / rev * 100) : 0).toFixed(1) + '%';
        document.getElementById('ratioNet').textContent = (rev > 0 ? (ni / rev * 100) : 0).toFixed(1) + '%';
        document.getElementById('ratioDte').textContent = (eq > 0 ? (debt / eq) : 0).toFixed(2) + 'x';
        document.getElementById('ratioRoe').textContent = (eq > 0 ? (ni / eq * 100) : 0).toFixed(1) + '%';
      }

      ['rCurrentAssets', 'rInventory', 'rCurrentLiab', 'rRevenue', 'rCogs', 'rNetIncome', 'rEquity', 'rDebt'].forEach(function (id) {
        document.getElementById(id).addEventListener('input', calcRatios);
      });

      // =========================================================
      // 7. MODULE 5: KRA DEADLINES (Searchable & Filterable)
      // =========================================================
      var deadlinesData = [
        { tax: 'PAYE (Pay As You Earn)', freq: 'Monthly', due: '9th of following month', note: 'Includes NSSF, SHIF & AHL payroll remittance.' },
        { tax: 'VAT (Value Added Tax)', freq: 'Monthly', due: '20th of following month', note: 'eTIMS-compliant invoices required for input tax claims.' },
        { tax: 'Withholding VAT (WHV)', freq: 'Transactional', due: '5 working days after deduction', note: '2% of taxable (VAT-exclusive) value by appointed agents.' },
        { tax: 'Turnover Tax (TOT)', freq: 'Monthly', due: '20th of following month', note: '1.5% final tax on gross sales (KES 1M - 25M/yr).' },
        { tax: 'Monthly Rental Income (MRI)', freq: 'Monthly', due: '20th of following month', note: '7.5% on gross residential rent (KES 288k - 15M/yr).' },
        { tax: 'Excise Duty', freq: 'Monthly', due: '20th of following month', note: 'For specified excisable goods & services.' },
        { tax: 'Withholding Tax (WHT)', freq: 'Transactional', due: '5 working days after deduction', note: 'Deducted at source on qualifying payments.' },
        { tax: 'Instalment Tax', freq: 'Quarterly', due: '20th of months 4, 6, 9 & 12', note: '25% each instalment toward annual tax liability.' },
        { tax: 'Corporate Income Tax (CIT)', freq: 'Annual', due: '6 months after year-end', note: 'Filed via IT2C return on iTax.' },
        { tax: 'Individual Annual Return', freq: 'Annual', due: '30th April (from Jan 2027)', note: 'Previously 30th June; moved earlier to 30th April.' },
        { tax: 'Capital Gains Tax (CGT)', freq: 'Transactional', due: 'On or before property transfer', note: '15% on net gain of land, buildings or unlisted shares.' },
        { tax: 'Advance Tax (PSVs / Commercial)', freq: 'Annual', due: 'Before annual vehicle inspection', note: 'Based on tonnage or passenger capacity.' }
      ];

      function renderDeadlines() {
        var q = (document.getElementById('deadlineSearch').value || '').toLowerCase();
        var f = document.getElementById('deadlineFilter').value;
        var tbody = document.getElementById('deadlinesTbody');
        tbody.innerHTML = '';

        deadlinesData.filter(function (row) {
          var matchFreq = (f === 'all' || row.freq === f);
          var matchQ = !q || (row.tax + ' ' + row.due + ' ' + row.note).toLowerCase().indexOf(q) !== -1;
          return matchFreq && matchQ;
        }).forEach(function (row) {
          var tr = document.createElement('tr');
          tr.className = 'hover:bg-slate-50 transition';
          tr.innerHTML =
            '<td class="px-5 py-3 font-bold text-slate-900">' + row.tax + '</td>' +
            '<td class="px-5 py-3"><span class="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">' + row.freq + '</span></td>' +
            '<td class="px-5 py-3 font-semibold text-kra-600">' + row.due + '</td>' +
            '<td class="px-5 py-3 text-slate-600 text-xs">' + row.note + '</td>';
          tbody.appendChild(tr);
        });
      }

      document.getElementById('deadlineSearch').addEventListener('input', renderDeadlines);
      document.getElementById('deadlineFilter').addEventListener('change', renderDeadlines);

      // =========================================================
      // 8. MODULE 6: QUICK QUIZ
      // =========================================================
      var quizData = [
        {
          q: 'What is the monthly due date for PAYE in Kenya?',
          opts: ['5th of following month', '9th of following month', '20th of following month', '30th of following month'],
          ans: 1,
          exp: 'PAYE (and statutory payroll deductions) must be filed and paid by the 9th of the following month.'
        },
        {
          q: 'Which Excel formula correctly calculates SHIF with the KES 300 minimum (gross in B2)?',
          opts: ['=MIN(300,B2*0.0275)', '=MAX(300,B2*0.0275)', '=B2*0.015', '=IF(B2>300,B2,300)'],
          ans: 1,
          exp: 'Use MAX(300, B2*0.0275) so the result never drops below the KES 300 minimum.'
        },
        {
          q: 'What is the 2026 Corporate Income Tax (CIT) rate for a resident Kenyan company?',
          opts: ['15%', '25%', '30%', '37.5%'],
          ans: 2,
          exp: 'Resident companies pay 30% CIT, while non-resident branches pay 37.5%.'
        },
        {
          q: 'What is the NSSF Year 4 upper earnings limit per month (effective Feb 2026)?',
          opts: ['KES 36,000', 'KES 72,000', 'KES 108,000', 'KES 120,000'],
          ans: 2,
          exp: 'Year 4 (Feb 2026) sets Tier II upper limit at KES 108,000 (6% = max KES 6,480 total employee).'
        },
        {
          q: 'How soon must Withholding Tax (WHT) be remitted to KRA after deduction?',
          opts: ['5 working days', '9 calendar days', '20 working days', '30 days'],
          ans: 0,
          exp: 'WHT must be remitted within 5 working days of deduction.'
        },
        {
          q: 'What is the Turnover Tax (TOT) rate on gross sales for eligible small businesses?',
          opts: ['1.0%', '1.5%', '3.0%', '7.5%'],
          ans: 1,
          exp: 'Turnover Tax is 1.5% of gross sales (MRI is 7.5% and DAT is 3%).'
        }
      ];

      var quizAnswered = {};
      var quizScore = 0;

      function renderQuiz() {
        var container = document.getElementById('quizContainer');
        container.innerHTML = '';
        quizAnswered = {};
        quizScore = 0;
        document.getElementById('quizScore').textContent = '0';

        quizData.forEach(function (item, idx) {
          var card = document.createElement('div');
          card.className = 'rounded-2xl bg-white p-5 shadow-sm border border-slate-200 space-y-3';
          var optsHtml = item.opts.map(function (opt, oIdx) {
            return '<button type="button" data-q="' + idx + '" data-o="' + oIdx + '" class="quiz-opt w-full text-left rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition">' + opt + '</button>';
          }).join('');
          card.innerHTML =
            '<div class="text-xs font-bold text-excel-700">Question ' + (idx + 1) + '</div>' +
            '<div class="text-sm font-extrabold text-slate-900">' + item.q + '</div>' +
            '<div class="space-y-2">' + optsHtml + '</div>' +
            '<p id="qexp-' + idx + '" class="hidden text-xs rounded-lg p-2.5 bg-slate-50 text-slate-700 border border-slate-200"></p>';
          container.appendChild(card);
        });

        container.querySelectorAll('.quiz-opt').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var qIdx = parseInt(btn.getAttribute('data-q'), 10);
            var oIdx = parseInt(btn.getAttribute('data-o'), 10);
            if (quizAnswered[qIdx]) return;
            quizAnswered[qIdx] = true;

            var qItem = quizData[qIdx];
            var expEl = document.getElementById('qexp-' + qIdx);
            if (oIdx === qItem.ans) {
              quizScore++;
              btn.classList.remove('bg-slate-50', 'border-slate-200', 'text-slate-800');
              btn.classList.add('bg-excel-50', 'border-excel-600', 'text-excel-800');
              expEl.textContent = 'Correct! ' + qItem.exp;
            } else {
              btn.classList.remove('bg-slate-50', 'border-slate-200', 'text-slate-800');
              btn.classList.add('bg-kra-50', 'border-kra-600', 'text-kra-700');
              expEl.textContent = 'Not quite. ' + qItem.exp;
            }
            expEl.classList.remove('hidden');
            document.getElementById('quizScore').textContent = String(quizScore);
          });
        });
      }

      document.getElementById('resetQuizBtn').addEventListener('click', renderQuiz);

      // =========================================================
      // 9. MODULE 7: iTAX PORTAL GUIDE (14 Interactive Tabs)
      // =========================================================
      // 9. MODULE 7: iTAX PORTAL GUIDE (14 Dropdown Menus)
      // =========================================================
      var itaxMenus = {
        home: {
          label: 'Home',
          row: 'Row 1 • Home',
          items: [
            {
              key: 'dashboard',
              label: 'Taxpayer Dashboard & Overview',
              overview: 'The main iTax landing page summarizing your active taxpayer profile, registered tax obligations, compliance alerts, and quick links to filing and payment services.',
              steps: ['Sign in to iTax with your KRA PIN and password.', 'Inspect the Taxpayer Details box on the left side of the dashboard.', 'Check your active tax obligations and Tax Compliance Certificate (TCC) status.', 'Use the red top navigation bar to open any required module.'],
              docs: ['KRA PIN', 'iTax Password', 'Security Stamp / OTP access'],
              tip: 'Confirm your registered station and contact details right after logging in so official KRA notices reach you on time.'
            },
            {
              key: 'profile',
              label: 'Profile Summary & Obligations',
              overview: 'Displays your full taxpayer bio-data, registered tax obligations (Income Tax, VAT, PAYE, TOT, MRI), physical/postal address, and tax agent details.',
              steps: ['From Home, locate the Taxpayer Details summary panel.', 'Review the list of active obligations and effective registration dates.', 'Verify your email address, mobile number, and accounting year-end.', 'If any detail is outdated, go to Registration → Amend PIN Details.'],
              docs: ['Current PIN Certificate', 'Business CR12 (for companies)', 'Active Email & Phone Number'],
              tip: 'Make sure your accounting year-end matches your CR12/financial statements because CIT (IT2C) is due 6 months after year-end.'
            },
            {
              key: 'alerts',
              label: 'Quick Notifications & Alerts',
              overview: 'Shows urgent system announcements, pending return reminders, password expiry warnings, and links to newly received KRA notices.',
              steps: ['Check the top announcement banner and alert boxes on the Home screen.', 'Click any notice link to open full details in e-Communication.', 'Note any filing deadlines, assessment numbers, or response dates.', 'Save PDF copies of important notices for your compliance file.'],
              docs: ['None required to view alerts', 'Reference numbers for follow-up queries'],
              tip: 'Statutory timelines such as the 30-day objection window start from the date a notice is issued on iTax.'
            }
          ]
        },
        tims: {
          label: 'TIMS',
          row: 'Row 1 • TIMS',
          items: [
            {
              key: 'status',
              label: 'eTIMS / TIMS Registration Status',
              overview: 'Lets you verify whether your business is properly onboarded onto the Tax Invoice Management System (TIMS) or eTIMS electronic invoicing platform.',
              steps: ['Click TIMS → eTIMS / TIMS Registration Status.', 'View your onboarding approval status and active invoicing channel.', 'Confirm your KRA PIN is mapped to the correct business branch.', 'Initiate onboarding if your status shows Pending or Not Registered.'],
              docs: ['KRA PIN', 'Business Registration Certificate', 'eTIMS Onboarding Commitment Form (if applicable)'],
              tip: 'In 2026, all business expenses and input VAT claims must be supported by valid eTIMS-generated invoices to be tax deductible.'
            },
            {
              key: 'invoices',
              label: 'Manage Trader Invoices',
              overview: 'Allows taxpayers to inspect transmitted sales and purchase tax invoices, verify invoice numbers, and reconcile eTIMS records before filing VAT or Income Tax.',
              steps: ['Open TIMS → Manage Trader Invoices.', 'Filter by date range, invoice type, or buyer/seller PIN.', 'Check that all issued invoices show successful transmission to KRA.', 'Export summaries to Excel to reconcile against your accounting books.'],
              docs: ['Invoice date range', 'Buyer/Seller KRA PINs', 'Internal sales/purchase ledger for reconciliation'],
              tip: 'Reconcile your eTIMS sales and purchases monthly before the 20th to avoid auto-populated VAT return discrepancies.'
            },
            {
              key: 'etr',
              label: 'ETR Device & Integration Status',
              overview: 'Shows registered electronic tax register (ETR) devices, control unit serial numbers, software integration API keys, and last heartbeat timestamps.',
              steps: ['Select TIMS → ETR Device & Integration Status.', 'Review each registered device serial number and activation status.', 'Verify the last transmission timestamp is current.', 'Report faulty or retired devices for formal deregistration.'],
              docs: ['Device Serial Number', 'Control Unit ID', 'System Integrator / Vendor Details'],
              tip: 'Keep a backup eTIMSLite or web invoicing option ready in case a hardware ETR device experiences downtime.'
            }
          ]
        },
        registration: {
          label: 'Registration',
          row: 'Row 1 • Registration',
          items: [
            {
              key: 'amend',
              label: 'Amend PIN Details',
              overview: 'Updates your taxpayer registration profile including email, phone number, physical address, directors, shareholders, or bank details.',
              steps: ['Go to Registration → Amend PIN Details.', 'Choose Online Form and select the sections you want to update.', 'Enter the new details and upload supporting documents.', 'Submit and save the acknowledgement receipt.'],
              docs: ['National ID / Passport', 'CR12 (for companies)', 'Bank Confirmation Letter (if updating bank details)'],
              tip: 'Amendments to directors or tax obligations require KRA Tax Service Office (TSO) approval before taking effect.'
            },
            {
              key: 'obligations',
              label: 'Register Other Tax Obligations',
              overview: 'Allows you to add new tax obligations such as VAT, PAYE, Excise Duty, Turnover Tax (TOT), or Monthly Rental Income (MRI) to an existing PIN.',
              steps: ['Click Registration → Amend PIN Details.', 'Tick the Tax Obligations section and add the required obligation.', 'Provide the effective start date and turnover estimate.', 'Submit the application and await TSO approval if required.'],
              docs: ['Projected annual turnover details', 'Payroll staff count (for PAYE)', 'Lease agreement (for MRI)'],
              tip: 'Register for VAT once your taxable turnover reaches KES 5,000,000 in any 12-month period to avoid mandatory registration penalties.'
            },
            {
              key: 'dormancy',
              label: 'Dormancy / Cancellation of PIN',
              overview: 'Used when a business ceases operations temporarily (dormancy) or permanently (cancellation/deregistration) so nil-filing obligations can be halted legally.',
              steps: ['Clear all outstanding returns, taxes, and assessments in My Ledger.', 'Go to Registration → e-Cancellation / Dormancy Request.', 'State the reason and effective date of cessation.', 'Attach supporting closure documents and submit.'],
              docs: ['Board Resolution / Closure Letter', 'CR12 / Gazette Notice (if winding up)', 'Final Audited Accounts'],
              tip: 'Do not simply stop filing returns for an inactive business—apply formally for dormancy or cancellation to prevent accruing monthly non-filing penalties.'
            },
            {
              key: 'opt',
              label: 'Opt In / Opt Out (TOT & MRI)',
              overview: 'Lets eligible small businesses or residential landlords opt into or out of simplified tax regimes: Turnover Tax (1.5%) or Monthly Rental Income (7.5%).',
              steps: ['Open Registration → Amend PIN Details (Tax Obligations).', 'Select Turnover Tax (TOT) or Monthly Rental Income (MRI).', 'Indicate Opt In or Opt Out with the effective date.', 'Submit and confirm the obligation appears correctly on Home.'],
              docs: ['Annual Gross Sales Schedule (KES 1M–25M for TOT)', 'Residential Rent Roll (KES 288k–15M for MRI)'],
              tip: 'TOT is due on the 20th of every month at 1.5% of gross sales; MRI is due on the 20th at 7.5% of gross residential rent.'
            },
            {
              key: 'reprint',
              label: 'Reprint Registration Certificate',
              overview: 'Instantly downloads a fresh PDF copy of your official KRA PIN Registration Certificate showing your active obligations.',
              steps: ['Click Registration → Reprint Registration Certificate.', 'Confirm your PIN details on the screen.', 'Click Download / Print PDF.', 'Save a digital copy for banks, tenders, and HR onboarding.'],
              docs: ['No upload documents required', 'Active iTax login session'],
              tip: 'Banks and employers often ask for a recently reprinted PIN Certificate showing up-to-date obligations.'
            }
          ]
        },
        returns: {
          label: 'Returns',
          row: 'Row 1 • Returns',
          items: [
            {
              key: 'file',
              label: 'File Return (IT1 / IT2C / VAT / PAYE)',
              overview: 'The core filing menu where you upload completed Excel/ODS templates or submit online returns for Income Tax, VAT, PAYE, TOT, and MRI.',
              steps: ['Go to Returns → File Return and select the Tax Obligation.', 'Download the official template, enable macros, and enter your figures.', 'Click Validate in Excel to generate the compressed .zip file.', 'Upload the .zip file, select the return period, and click Submit.'],
              docs: ['Validated .zip return file', 'eTIMS invoice schedules (VAT)', 'Payroll master / P9 data (PAYE)', 'Audited Financials (IT2C)'],
              tip: 'Deadlines: PAYE 9th, VAT/TOT/MRI 20th, CIT (IT2C) 6 months after year-end, and Individual Annual Returns 30th April (from Jan 2027).'
            },
            {
              key: 'nil',
              label: 'File Nil Return',
              overview: 'Used to declare that you had zero taxable income, sales, or payroll during a specific tax period so your account remains compliant.',
              steps: ['Select Returns → File Nil Return.', 'Choose the Type (Self) and the Tax Obligation.', 'Confirm the Return Period From/To dates.', 'Click Submit and download the Nil Return Acknowledgement Receipt.'],
              docs: ['No documents required', 'Verify you genuinely had zero taxable activity'],
              tip: 'Always file a Nil Return before the deadline even if you earned nothing—late Nil returns still attract statutory penalties.'
            },
            {
              key: 'view',
              label: 'View Filed Returns',
              overview: 'Provides a searchable archive of all previously submitted returns, acknowledgement numbers, filing dates, and downloadable PDF copies.',
              steps: ['Open Returns → View Filed Returns.', 'Select the Tax Obligation and date range.', 'Click Consult to list all submitted returns.', 'Download any Acknowledgement Receipt or full return copy.'],
              docs: ['Tax Obligation name', 'Approximate filing date range'],
              tip: 'Keep your latest filing receipts handy when applying for a Tax Compliance Certificate (TCC) or bank financing.'
            },
            {
              key: 'amendreturn',
              label: 'File Amended Return',
              overview: 'Allows you to correct omissions or errors in an already submitted return by uploading a revised .zip template.',
              steps: ['Go to Returns → File Amended Return.', 'Select the Tax Obligation and the period being amended.', 'Upload the corrected, validated .zip return file.', 'State the reason for amendment and submit.'],
              docs: ['Original Acknowledgement Receipt Number', 'Corrected .zip return file', 'Reconciliation schedule explaining changes'],
              tip: 'If an amended return reduces tax payable, it may require KRA officer review and supporting documents before approval.'
            },
            {
              key: 'template',
              label: 'Download Return Template',
              overview: 'Provides the latest official KRA Excel (.xlsm) and OpenOffice (.ods) return templates for IT1, IT2C, VAT, PAYE, and Excise Duty.',
              steps: ['Click Returns → Download Return Template.', 'Select the exact tax head and current version.', 'Save the file and enable Excel Macros before editing.', 'Always re-download templates periodically to ensure you have the latest tax bands.'],
              docs: ['Microsoft Excel (macros enabled) or LibreOffice Calc'],
              tip: 'Using an outdated PAYE template will fail validation because 2026 NSSF Year 4 (KES 108,000 cap), SHIF (2.75%), and AHL (1.5%) rules must match.'
            }
          ]
        },
        debt: {
          label: 'Debt and Enforcement',
          row: 'Row 1 • Debt and Enforcement',
          items: [
            {
              key: 'waiver',
              label: 'Apply for Tax Amnesty / Waiver',
              overview: 'Allows taxpayers to formally apply for a waiver or statutory amnesty on accrued penalties and interest.',
              steps: ['Open Debt and Enforcement → Apply for Tax Amnesty / Waiver.', 'Select the Tax Obligation and tax period.', 'Enter the waiver grounds and attach supporting evidence.', 'Submit and track status using the acknowledgement number.'],
              docs: ['Written Justification Letter', 'Proof of Principal Tax Payment', 'Financial hardship records (if applicable)'],
              tip: 'Confirm your exact principal vs. penalty balance in My Ledger first—principal tax is normally paid in full before a waiver is approved.'
            },
            {
              key: 'plan',
              label: 'Installment Payment Plan Request',
              overview: 'Lets you request a structured monthly payment plan to settle verified tax arrears over an agreed schedule.',
              steps: ['Click Debt and Enforcement → Installment Payment Plan Request.', 'Select the arrears period and proposed repayment schedule.', 'Upload your cash-flow projection and commitment letter.', 'Submit for KRA debt officer approval.'],
              docs: ['Proposed Repayment Schedule', 'Bank Statements / Cash-Flow Forecast', 'Formal Commitment Letter'],
              tip: 'Honour every instalment date strictly; defaulting on an approved payment plan can trigger immediate enforcement or agency notices.'
            },
            {
              key: 'notices',
              label: 'View Tax Demand Notices & Agency Notices',
              overview: 'Displays formal KRA demand letters, overdue tax warnings, and bank/client agency notices issued on your account.',
              steps: ['Navigate to Debt and Enforcement → View Demand / Agency Notices.', 'Filter by status (Open, Resolved, Under Review).', 'Download the PDF notice to inspect the demanded amount and tax period.', 'Act immediately by paying, reconciling in My Ledger, or lodging an objection.'],
              docs: ['Notice Reference Number', 'Payment Receipts (if already settled)'],
              tip: 'Never ignore a Demand Notice—unresolved demands can escalate to agency notices freezing bank accounts.'
            }
          ]
        },
        payments: {
          label: 'Payments',
          row: 'Row 1 • Payments',
          items: [
            {
              key: 'prn',
              label: 'Payment Registration (Generate PRN)',
              overview: 'Creates an official e-Slip with a unique Payment Registration Number (PRN) required to pay any KRA tax.',
              steps: ['Click Payments → Payment Registration.', 'Choose Tax Head, Sub-Head, Payment Type, and Tax Period.', 'Enter the amount payable, click Add, and click Submit.', 'Download the Payment Slip PDF containing your PRN.'],
              docs: ['Exact Tax Amount', 'Tax Period (Month/Year)', 'Return Acknowledgement Number (if applicable)'],
              tip: 'Double-check the Tax Head and Period before generating the PRN to avoid having to apply for a payment transfer later.'
            },
            {
              key: 'epay',
              label: 'Make e-Payment (M-Pesa / Bank / Card)',
              overview: 'Guides you on paying a generated PRN instantly via M-Pesa Paybill, mobile banking, RTGS/EFT, or approved commercial bank branches.',
              steps: ['Copy the 16-digit PRN from your generated e-Slip.', 'For M-Pesa: use Paybill 222222 (or 572572), Account = PRN, enter exact amount.', 'Complete the payment and wait for confirmation SMS.', 'Verify posting under Consult Payment Status.'],
              docs: ['Active PRN e-Slip', 'Sufficient M-Pesa / Bank Balance'],
              tip: 'PAYE PRNs must be paid by the 9th of the next month; VAT/TOT/MRI PRNs by the 20th; WHT within 5 working days of deduction.'
            },
            {
              key: 'consult',
              label: 'Consult Payment Status & E-Slips',
              overview: 'Checks whether a PRN payment has been received, posted to your ledger, or expired before payment.',
              steps: ['Go to Payments → Consult Payment.', 'Enter the PRN or select a date range.', 'Check Status (Pending, Paid, Posted, or Expired).', 'Download a duplicate E-Slip or payment receipt if needed.'],
              docs: ['PRN Number or M-Pesa / Bank Transaction Reference'],
              tip: 'Allow a few hours (or 1 banking day for RTGS) for bank payments to reflect as Posted in My Ledger.'
            },
            {
              key: 'transfer',
              label: 'Transfer Payment to Another Obligation',
              overview: 'Used when a payment was accidentally remitted under the wrong Tax Head, Sub-Head, or period and needs to be reallocated.',
              steps: ['Select Payments → Transfer Payment.', 'Select the misallocated payment receipt and source obligation.', 'Specify the correct destination obligation and tax period.', 'Upload supporting proof and submit for KRA approval.'],
              docs: ['Original Payment Slip / Receipt', 'Written Request Letter explaining the error'],
              tip: 'Prevention is faster than transfers—always verify your e-Slip Tax Head (e.g., PAYE vs Income Tax) before paying.'
            }
          ]
        },
        disputes: {
          label: 'Assessment Disputes',
          row: 'Row 1 • Assessment Disputes',
          items: [
            {
              key: 'objection',
              label: 'File an Objection Application',
              overview: 'Formally challenges a KRA tax assessment you disagree with by lodging a Notice of Objection online.',
              steps: ['Go to Assessment Disputes → File an Objection Application.', 'Enter the Assessment Number and tax period.', 'State clear legal/factual grounds of objection.', 'Attach supporting schedules and submit to get an acknowledgement receipt.'],
              docs: ['Assessment Order PDF', 'Reconciliation Schedules & Invoices', 'Grounds of Objection Letter'],
              tip: 'You must lodge your objection within 30 days of receiving the assessment, or the tax becomes final and legally payable.'
            },
            {
              key: 'status',
              label: 'View Objection Decision Status',
              overview: 'Tracks the review progress of your lodged Notice of Objection and downloads the Commissioner’s Objection Decision.',
              steps: ['Open Assessment Disputes → View Objection Decision Status.', 'Search by Objection Number or date range.', 'Check status (Under Review, Allowed, Partially Allowed, or Rejected).', 'Download the official Objection Decision PDF.'],
              docs: ['Objection Acknowledgement Number'],
              tip: 'Respond quickly if the Independent Review of Objections (IRO) requests additional invoices or schedules.'
            },
            {
              key: 'tat',
              label: 'Appeal to Tax Appeals Tribunal (TAT) Guide',
              overview: 'Provides guidance when you remain dissatisfied with KRA’s Objection Decision and wish to escalate the dispute to the Tax Appeals Tribunal.',
              steps: ['Review the Objection Decision and statutory appeal deadline.', 'Prepare your Notice of Appeal, Memorandum of Appeal, and Statement of Facts.', 'File with the Tax Appeals Tribunal registry within 30 days of the decision.', 'Notify KRA Legal Services and retain all stamped copies.'],
              docs: ['Objection Decision', 'Memorandum of Appeal & Statement of Facts', 'Filing Fee Proof'],
              tip: 'If you appeal to TAT, ensure you also consider Alternative Dispute Resolution (ADR) which can settle disputes faster outside litigation.'
            }
          ]
        },
        refund: {
          label: 'Refund',
          row: 'Row 1 • Refund',
          items: [
            {
              key: 'apply',
              label: 'Apply for Tax Refund (VAT / Overpayment)',
              overview: 'Submits a formal claim for overpaid taxes, excess VAT input credits from zero-rated supplies, or erroneous payments.',
              steps: ['Confirm your Bank Account details are updated under Registration.', 'Click Refund → Apply for Refund and select the Tax Obligation.', 'Enter the refund amount, tax period, and reason.', 'Attach required audit certificates/schedules and submit.'],
              docs: ['Auditor’s Certificate (for large VAT claims)', 'Bank Details Confirmation', 'Purchase/Sales Reconciliation Schedules'],
              tip: 'Ensure all returns are filed and zero arrears exist—KRA will automatically offset any unpaid tax before disbursing a refund.'
            },
            {
              key: 'status',
              label: 'Check Refund Application Status',
              overview: 'Monitors your refund claim from submission through verification, audit review, approval, and payment processing.',
              steps: ['Go to Refund → Check Refund Application Status.', 'Enter your Refund Application Number or date range.', 'View the current stage (Pending, Under Verification, Approved, Paid).', 'Check e-Communication for any requests for extra documents.'],
              docs: ['Refund Acknowledgement Receipt Number'],
              tip: 'Keep all original eTIMS invoices and export entries organized to speed up KRA refund verification.'
            },
            {
              key: 'advice',
              label: 'View Refund Payment Advice',
              overview: 'Downloads the official Refund Payment Advice showing the approved amount, any offsets applied, and the bank transfer date.',
              steps: ['Open Refund → View Refund Payment Advice.', 'Select the approved refund claim.', 'Download the PDF Payment Advice.', 'Reconcile the net disbursement against your bank statement.'],
              docs: ['Refund Claim Number', 'Bank Statement for reconciliation'],
              tip: 'Record approved refund offsets in your accounting software (Acacia Books / Excel) so your tax ledger stays balanced.'
            }
          ]
        },
        certificates: {
          label: 'Certificates',
          row: 'Row 1 • Certificates',
          items: [
            {
              key: 'tcc',
              label: 'Apply for Tax Compliance Certificate (TCC)',
              overview: 'Applies for the official KRA Tax Compliance Certificate required for tenders, employment, loans, and licensing.',
              steps: ['Verify all returns are filed and balances are zero in My Ledger.', 'Click Certificates → Apply for TCC.', 'Select the reason for application and click Submit.', 'Download your TCC PDF instantly (if auto-approved).'],
              docs: ['Clean My Ledger balance', 'All tax returns filed up to date'],
              tip: 'A TCC is typically valid for 12 months. Always check My Ledger before applying so the system approves it immediately.'
            },
            {
              key: 'reprint',
              label: 'Reprint TCC',
              overview: 'Downloads a duplicate copy of your valid Tax Compliance Certificate without submitting a new application.',
              steps: ['Open Certificates → Consult / Reprint TCC.', 'Locate your active certificate number.', 'Click Download PDF.', 'Verify its validity date before submitting to a client or employer.'],
              docs: ['Active iTax session'],
              tip: 'Third parties can verify any TCC online using the TCC Checker under Useful Links.'
            },
            {
              key: 'exemption',
              label: 'Tax Exemption Certificate Request',
              overview: 'Used by eligible persons with disabilities (PWD) or approved charitable/non-profit organizations to apply for Income Tax Exemption.',
              steps: ['Go to Certificates → Apply for Tax Exemption Certificate.', 'Select the exemption category (e.g., PWD or Charitable Trust).', 'Upload required medical/NCPWD or NGO Board certificates.', 'Submit and await KRA vetting approval.'],
              docs: ['NCPWD Card / Medical Report (PWD)', 'Trust Deed / Audited Accounts (Charitable Org)'],
              tip: 'Keep track of your exemption certificate expiry date and renew early to avoid payroll or withholding tax deductions.'
            },
            {
              key: 'wht',
              label: 'Withholding Tax (WHT) Certificates',
              overview: 'Lets you view, verify, and download official Withholding Tax (WHT / WHV) certificates issued to you by clients or employers.',
              steps: ['Click Certificates → Withholding Tax Certificates.', 'Filter by Withholder PIN or date range.', 'Download PDF copies of each certificate.', 'Verify the credits match your Self-Assessment Ledger.'],
              docs: ['Withholder KRA PIN (optional filter)', 'Tax Year / Period'],
              tip: 'WHT credits reduce your final Income Tax payable in IT1 / IT2C—always reconcile them before filing your annual return.'
            }
          ]
        },
        links: {
          label: 'Useful Links',
          row: 'Row 2 • Useful Links',
          items: [
            {
              key: 'manuals',
              label: 'iTax Return Guides & Manuals',
              overview: 'Quick access to official KRA PDF user guides, step-by-step filing manuals, and FAQs for every tax obligation.',
              steps: ['Click Useful Links → iTax Return Guides & Manuals.', 'Select the topic (e.g., IT1, IT2C, VAT, PAYE, eTIMS).', 'Download the latest PDF guide for offline reference.'],
              docs: ['PDF reader'],
              tip: 'Always check for updated manuals whenever the Finance Act introduces new rates or relief rules.'
            },
            {
              key: 'calculators',
              label: 'Tax Calculator & Rate Sheets',
              overview: 'Links to KRA public rate sheets, tax bands, and official calculators to verify your manual or Excel computations.',
              steps: ['Open Useful Links → Tax Calculator & Rate Sheets.', 'Choose PAYE, VAT, WHT, TOT, or Stamp Duty.', 'Cross-check your Excel formulas in Modules 1–3 against KRA’s official rates.'],
              docs: ['Gross salary / invoice / transaction figures'],
              tip: 'For 2026 payroll, confirm NSSF Year 4 (up to KES 108,000), SHIF (2.75% min 300), and AHL (1.5%).'
            },
            {
              key: 'centres',
              label: 'KRA Service Centres & Huduma Desks',
              overview: 'Directory of KRA Tax Service Offices (TSOs), regional offices, and Huduma Centre tax desks nationwide.',
              steps: ['Select Useful Links → KRA Service Centres & Huduma Desks.', 'Locate the nearest office to your registered tax station.', 'Note operating hours and contact numbers before visiting.'],
              docs: ['Original ID & PIN Certificate (for in-person visits)'],
              tip: 'Most services are now 100% online on iTax—visit a TSO only for complex amendments, audits, or document verification.'
            }
          ]
        },
        ecomm: {
          label: 'e-Communication',
          row: 'Row 2 • e-Communication',
          items: [
            {
              key: 'received',
              label: 'View Received Messages / Notices',
              overview: 'Your official inbox containing KRA assessment orders, waiver letters, compliance reminders, and audit queries.',
              steps: ['Click e-Communication → Received Messages.', 'Filter by date range or subject.', 'Click a message to read and download any attached PDF notices.'],
              docs: ['None required to read inbox'],
              tip: 'Check this inbox monthly—some demand letters are delivered here before being sent by email.'
            },
            {
              key: 'sent',
              label: 'Check Sent Messages',
              overview: 'Archive of all messages, replies, and electronic submissions you have sent to KRA through the iTax portal.',
              steps: ['Open e-Communication → Sent Messages.', 'Search by subject or date.', 'Confirm delivery timestamp and keep copies for your audit trail.'],
              docs: ['Reference numbers for tracking'],
              tip: 'Sent timestamps serve as proof that you responded to a KRA query within the deadline.'
            },
            {
              key: 'reply',
              label: 'Reply to KRA Compliance Query',
              overview: 'Allows you to respond directly to an officer’s compliance inquiry or request for clarification with attached schedules.',
              steps: ['Open the received query in e-Communication.', 'Click Reply and type a clear, factual response.', 'Attach requested PDF invoices, bank statements, or Excel schedules.', 'Click Send and save the confirmation.'],
              docs: ['Query Reference Number', 'Supporting PDF/Excel attachments'],
              tip: 'Keep attachments under the portal file size limit and combine multi-page invoices into a single clear PDF.'
            }
          ]
        },
        ledger: {
          label: 'My Ledger',
          row: 'Row 2 • My Ledger',
          items: [
            {
              key: 'general',
              label: 'General Ledger Statement',
              overview: 'Displays a complete chronological statement of every tax assessment, payment, penalty, interest, and WHT credit on your KRA account.',
              steps: ['Click My Ledger → General Ledger.', 'Select the Tax Obligation and date range.', 'Click Show Ledger to view Debit and Credit entries.', 'Investigate any unexpected debit balance right away.'],
              docs: ['Tax Obligation & Date Range'],
              tip: 'Treat My Ledger like a bank statement—reconcile it quarterly against your accounting software.'
            },
            {
              key: 'balance',
              label: 'View Obligation-by-Obligation Balance',
              overview: 'Breaks down your exact net balance payable or credit available separately for Income Tax, VAT, PAYE, TOT, MRI, and Excise.',
              steps: ['Open My Ledger → Obligation Balance Summary.', 'Review each row for principal tax, penalties, and interest.', 'Note any credit balances available to offset future tax.'],
              docs: ['None required'],
              tip: 'A clean zero balance across every obligation is required for instant Tax Compliance Certificate (TCC) approval.'
            },
            {
              key: 'export',
              label: 'Export Ledger to Excel / PDF',
              overview: 'Downloads your iTax ledger statement in Excel or PDF format for external audits, reconciliations, and management reporting.',
              steps: ['Display your ledger using General Ledger.', 'Click the Export to Excel or Export to PDF icon.', 'Save the file in your annual tax compliance folder.', 'Match every payment line against your bank statements.'],
              docs: ['Microsoft Excel or PDF viewer'],
              tip: 'Use Excel SUMIF/VLOOKUP formulas on exported ledgers to reconcile large annual PAYE and WHT accounts in seconds.'
            }
          ]
        },
        whit: {
          label: 'Declaration of Manual WHIT credits',
          row: 'Row 2 • Manual WHIT Credits',
          items: [
            {
              key: 'declare',
              label: 'Declare Manual WHT Credit',
              overview: 'Submits older or manual Withholding Income Tax (WHIT) certificates that were not auto-captured in your iTax ledger.',
              steps: ['Click Declaration of Manual WHIT credits → Declare Manual WHT Credit.', 'Enter Certificate Number, Withholder PIN, Date, and Tax Amount.', 'Attach a clear scanned copy of the original certificate.', 'Submit for KRA verification.'],
              docs: ['Original Manual WHT Certificate Scan', 'Withholder KRA PIN', 'Payment Proof / Invoice'],
              tip: 'Modern WHT is auto-generated on iTax—only declare eligible manual certificates that do not already appear in My Ledger.'
            },
            {
              key: 'view',
              label: 'View Declared Manual Credits',
              overview: 'Lists all manual WHT credit declarations you have submitted along with their verification status (Pending, Approved, Rejected).',
              steps: ['Open Declaration of Manual WHIT credits → View Declared Credits.', 'Search by certificate number or date range.', 'Check status and read any rejection remarks if flagged.'],
              docs: ['Declaration Reference Number'],
              tip: 'If a manual credit is rejected, review the remark and re-submit with clearer supporting scans.'
            },
            {
              key: 'reconcile',
              label: 'Reconcile Against Payment Slips',
              overview: 'Helps match approved manual WHT credits against your self-assessment tax payable so you do not overpay.',
              steps: ['Export your approved WHT declarations.', 'Compare total approved credits against My Ledger credit lines.', 'Ensure the balance carries correctly into your IT1 / IT2C annual return.'],
              docs: ['Approved WHT List', 'My Ledger Export', 'Bank / PRN Receipts'],
              tip: 'Reconcile WHT credits before submitting your annual return so your final balance due is 100% accurate.'
            }
          ]
        },
        logout: {
          label: 'Logout',
          row: 'Row 2 • Logout',
          items: [
            {
              key: 'checklist',
              label: 'Safe Logout Checklist',
              overview: 'Ensures you have completed all filings, saved acknowledgement receipts, and secured your taxpayer account before ending your session.',
              steps: ['Confirm all returns or amendments show Submitted successfully.', 'Download and back up every PDF Acknowledgement Receipt and e-Slip.', 'Clear downloaded sensitive files if using a public or shared PC.', 'Click Logout and close the browser window.'],
              docs: ['Backup folder for PDF receipts'],
              tip: 'Never leave an authenticated iTax tab open unattended—protect your KRA PIN and company financial data.'
            },
            {
              key: 'switch',
              label: 'Switch Taxpayer Account / Sign Out',
              overview: 'Securely terminates the current session so you can log in with another taxpayer PIN (for accountants and tax agents managing multiple clients).',
              steps: ['Click Logout on Row 2 of the red iTax bar.', 'Wait for the confirmation message and login redirect.', 'Enter the next taxpayer’s KRA PIN and password.', 'Verify the new company name appears on Home before filing.'],
              docs: ['Next client’s KRA PIN & authorization'],
              tip: 'In this training app, click the Sign Out button in the bottom-left sidebar footer to return to the Acacia Books Login Gate.'
            }
          ]
        }
      };

      var activeItaxParent = 'home';
      var activeItaxSubKey = 'dashboard';

      function closeAllItaxDropdowns() {
        document.querySelectorAll('.itax-dropdown').forEach(function (dd) {
          dd.classList.add('hidden');
        });
      }

      function populateItaxDropdowns() {
        document.querySelectorAll('.itax-menu-item').forEach(function (itemEl) {
          var parentKey = itemEl.getAttribute('data-itax-parent');
          var menuData = itaxMenus[parentKey];
          var dd = itemEl.querySelector('.itax-dropdown');
          if (!menuData || !dd) return;

          dd.innerHTML = menuData.items.map(function (sub) {
            var isSelected = (parentKey === activeItaxParent && sub.key === activeItaxSubKey);
            return '<button type="button" data-itax-parent="' + parentKey + '" data-itax-sub="' + sub.key + '" ' +
              'class="itax-sub-btn w-full text-left px-3.5 py-2.5 text-xs font-semibold border-b border-slate-100 last:border-b-0 transition cursor-pointer ' +
              (isSelected ? 'bg-[#FEE2E2] text-[#B91C1C]' : 'bg-white text-slate-800 hover:bg-[#DC2626] hover:text-white') + '">' +
              sub.label +
              '</button>';
          }).join('');

          dd.querySelectorAll('.itax-sub-btn').forEach(function (subBtn) {
            subBtn.addEventListener('click', function (e) {
              e.stopPropagation();
              var pKey = subBtn.getAttribute('data-itax-parent');
              var sKey = subBtn.getAttribute('data-itax-sub');
              selectItaxSubItem(pKey, sKey);
              closeAllItaxDropdowns();
            });
          });
        });
      }

      function selectItaxSubItem(parentKey, subKey) {
        var menuData = itaxMenus[parentKey] || itaxMenus.home;
        var subData = menuData.items.find(function (s) { return s.key === subKey; }) || menuData.items[0];
        activeItaxParent = parentKey;
        activeItaxSubKey = subData.key;

        // Highlight active parent tab
        document.querySelectorAll('.itax-menu-item').forEach(function (itemEl) {
          var btn = itemEl.querySelector('.itax-tab');
          if (!btn) return;
          if (itemEl.getAttribute('data-itax-parent') === activeItaxParent) {
            btn.classList.add('bg-[#8B0000]');
          } else {
            btn.classList.remove('bg-[#8B0000]');
          }
        });

        // Re-highlight active dropdown sub-item
        populateItaxDropdowns();

        // Update guidance panel
        document.getElementById('itaxParentCrumb').textContent = menuData.label;
        document.getElementById('itaxSubCrumb').textContent = subData.label;
        document.getElementById('itaxTitle').textContent = subData.label;
        document.getElementById('itaxRowTag').textContent = menuData.row;
        document.getElementById('itaxOverview').textContent = subData.overview;
        document.getElementById('itaxTip').textContent = subData.tip;

        document.getElementById('itaxSteps').innerHTML = subData.steps.map(function (s) {
          return '<li>' + s + '</li>';
        }).join('');

        document.getElementById('itaxDocs').innerHTML = subData.docs.map(function (d) {
          return '<li>' + d + '</li>';
        }).join('');
      }

      // Wire parent tab clicks to toggle their own dropdown
      document.querySelectorAll('.itax-menu-item .itax-tab').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var itemEl = btn.closest('.itax-menu-item');
          var dd = itemEl ? itemEl.querySelector('.itax-dropdown') : null;
          if (!dd) return;
          var wasOpen = !dd.classList.contains('hidden');
          closeAllItaxDropdowns();
          if (!wasOpen) {
            dd.classList.remove('hidden');
          }
        });
      });

      // Close dropdowns when clicking outside
      document.addEventListener('click', function () {
        closeAllItaxDropdowns();
      });

      // Run initial renders & calculations
      calcPayroll();
      calcCit();
      calcOtherTaxes();
      calcRatios();
      renderDeadlines();
      renderQuiz();
      selectItaxSubItem('home', 'dashboard');
    });
  

  /* ===== Study modules (ported from the Ledger learning path) ===== */
  (function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const fmt = (n) => Math.round(n).toLocaleString('en-US');
    const fmt2 = (n) => Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const num = (v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; };
    const store = {
      async get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
      async set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
    };

const scheduleData = [
  { title: "Foundations — the equation, debits &amp; credits, journal entries", tasks: [
    { label: "Learn the accounting equation: Assets = Liabilities + Equity", how: [
      "Write the equation at the top of a page: Assets = Liabilities + Equity.",
      "Take five transactions from your own life or business and, for each, name which of the three buckets it touches.",
      "Confirm the equation still balances after each one — if it doesn't, you've mis-bucketed something."
    ]},
    { label: "Memorize the debit/credit golden rules (DEAD CLIC)", how: [
      "Write the table: Assets/Expenses — Debit to increase, Credit to decrease. Liabilities/Equity/Income — Credit to increase, Debit to decrease.",
      "Say the mnemonic out loud: Debit — Expenses, Assets, Drawings. Credit — Liabilities, Income, Capital.",
      "Quiz yourself with 10 random accounts (rent, sales, loan, cash, capital...) and state 'debit' or 'credit' to increase each, without looking at the table."
    ]},
    { label: "Practice writing 20+ journal entries by hand", how: [
      "Use the format: Date / Account / Debit / Credit, one line per side, with a short narration underneath.",
      "Start simple: cash purchases and cash sales, one line of Dr and one of Cr each.",
      "Move to credit transactions: 'Dr Accounts Receivable / Cr Sales Revenue' for a sale on credit, 'Dr Purchases / Cr Accounts Payable' for a purchase on credit.",
      "For each entry, check that total debits equal total credits before moving to the next one."
    ]}
  ]},
  { title: "Ledger posting", tasks: [
    { label: "Post journal entries to T-accounts", how: [
      "Draw a T for every account that appears in your Week 1 journal entries.",
      "For each journal entry, post the debit amount to the left of its account's T and the credit amount to the right of the other account's T.",
      "Label each posting with its date so you can trace it back to the journal."
    ]},
    { label: "Balance each ledger account at period end", how: [
      "Total the debit side and the credit side of each T-account separately.",
      "Subtract the smaller total from the larger — that difference is the account's closing balance.",
      "Note which side the balance sits on: asset/expense accounts normally close on the debit side, liability/equity/income accounts on the credit side."
    ]},
    { label: "Practice with at least one full week of transactions", how: [
      "Invent or use real transactions for five business days — sales, a rent payment, a supplier bill, a bank deposit.",
      "Journal each one first, then post all of them to T-accounts.",
      "Balance every account you touched and write down each closing balance."
    ]}
  ]},
  { title: "Trial balance, errors, adjustments", tasks: [
    { label: "Extract a trial balance from your ledger", how: [
      "List every ledger account down the left, with a Debit column and a Credit column.",
      "Enter each account's closing balance in the column matching the side it fell on.",
      "Total both columns — if they match, your trial balance balances."
    ]},
    { label: "Learn the common errors it won't catch", how: [
      "Write out the three classic ones: a transaction posted entirely to the wrong account, an omitted transaction, and a transposition (e.g. 4,500 entered as 5,400) that happens on both sides.",
      "Understand why the trial balance stays balanced in each case — both sides are still equal, just wrong.",
      "If your totals genuinely don't match, look instead for a one-sided posting, a wrong-side entry, or an arithmetic slip."
    ]},
    { label: "Practice adjusting entries: depreciation, accruals, prepayments, bad debts", how: [
      "Depreciation: pick a fixed asset, apply a wear-and-tear rate, and journal 'Dr Depreciation Expense / Cr Accumulated Depreciation'.",
      "Accrual: an expense incurred but not yet billed — journal 'Dr Expense / Cr Accrued Liability'.",
      "Prepayment: an expense paid in advance — journal 'Dr Prepaid Expense (asset) / Cr Cash', then release it to expense over the period it covers.",
      "Bad debt: a debtor unlikely to pay — journal 'Dr Bad Debt Expense / Cr Accounts Receivable'."
    ]}
  ]},
  { title: "Basic financial statements", tasks: [
    { label: "Build a Statement of Profit or Loss (Income − Expenses)", how: [
      "From your adjusted trial balance, list every income account and sum them.",
      "List every expense account and sum them.",
      "Subtract total expenses from total income — that's your profit or loss for the period."
    ]},
    { label: "Build a Statement of Financial Position (Assets = Liabilities + Equity)", how: [
      "List every asset account balance and total them.",
      "List every liability account balance and total them.",
      "Add the period's profit (or subtract a loss) into equity, then confirm Assets = Liabilities + Equity."
    ]},
    { label: "Walk one full worked example from trial balance to both statements", how: [
      "Take the sample trial balance in the Bookkeeping Fundamentals module and sort each line into income, expense, asset, liability, or equity.",
      "Produce the P&amp;L first, since the profit figure feeds into equity.",
      "Then produce the Statement of Financial Position and confirm it balances."
    ]}
  ]},
  { title: "Kenyan tax framework", tasks: [
    { label: "Study VAT basics — rate, filing deadline, input/output VAT", how: [
      "Note the standard rate (16%) and which supplies are exempt, zero-rated, or standard-rated.",
      "Understand output VAT (charged on sales) minus input VAT (paid on purchases) = VAT payable or refundable.",
      "Note the filing deadline — by the 20th of the following month — and what happens if you file late."
    ]},
    { label: "Study PAYE basics — bands, relief, filing deadline", how: [
      "Look up the current PAYE tax bands on the KRA website (they change with each Finance Act).",
      "Note the personal relief amount and how it's deducted from tax payable, not from income.",
      "Note the filing/remittance deadline — by the 9th of the following month."
    ]},
    { label: "Study Withholding Tax basics", how: [
      "List the payment types it applies to: rent, professional fees, dividends, and similar.",
      "Note that the payer withholds the tax and remits it directly to KRA on the payee's behalf.",
      "Check the current WHT rate for two or three payment types relevant to your own work."
    ]},
    { label: "Check the KRA website for this year's Finance Act updates", how: [
      "Search 'KRA Finance Act' for the current year and skim the summary of changes.",
      "Compare any changed rate or threshold against what you noted above and correct it.",
      "Bookmark the page — this is a check to repeat every filing period, not a one-time read."
    ]}
  ]},
  { title: "Hands-on: iTax &amp; eTIMS", tasks: [
    { label: "Create a KRA iTax account if you have a PIN", how: [
      "Go to the iTax portal and register using your KRA PIN.",
      "Set up your login and complete any KYC/profile details it asks for.",
      "Explore the returns menu so you know where VAT, PAYE, and other returns are filed before you actually owe one."
    ]},
    { label: "Explore the eTIMS demo/training materials", how: [
      "Find KRA's eTIMS user guide and read the section for your business type (web portal, app, or API/ERP integration).",
      "Note the three ways to generate an invoice and which one fits how you already do business.",
      "Identify what counts as an eTIMS-compliant invoice, since only those are tax-deductible for the payer."
    ]},
    { label: "Walk through how an eTIMS invoice number and QR code are generated", how: [
      "Trace the sequence: invoice raised → submitted to eTIMS → KRA validates it → invoice number and QR code are returned.",
      "Note what the QR code is for — it lets anyone verify the invoice was actually validated by KRA.",
      "Compare that to a bill you receive from a supplier and check whether it carries the same validation."
    ]}
  ]},
  { title: "Practice in software", tasks: [
    { label: "Set up a free tool — Wave or Manager.io — or QuickBooks trial", how: [
      "Create an account and set up a chart of accounts that matches the ones you've been using on paper.",
      "Enter your opening balances so the books start from a real position.",
      "Familiarize yourself with where journal entries, invoices, and bills live in the interface."
    ]},
    { label: "Enter a full month of transactions end-to-end", how: [
      "Enter every sale as an invoice and every supplier purchase as a bill, rather than as raw journal entries where the software allows it.",
      "Record every cash and bank movement, including M-Pesa Paybill/Till settlements.",
      "Let the software post to the ledger automatically, then spot-check a few postings against what you'd expect by hand."
    ]},
    { label: "Reconcile the bank/M-Pesa statement against your entries", how: [
      "Pull the real bank/M-Pesa statement for the month.",
      "Match each statement line to an entry in your books, ticking off both as you go.",
      "Investigate anything left unmatched on either side — a timing difference, a bank charge you didn't record, or a duplicate entry."
    ]}
  ]},
  { title: "Consolidate", tasks: [
    { label: "Run your own trial balance from the month you entered", how: [
      "Generate the trial balance report from your software.",
      "Confirm debits equal credits.",
      "Cross-check two or three balances against your manual ledger from earlier weeks."
    ]},
    { label: "Produce a P&amp;L and Balance Sheet from it", how: [
      "Generate both reports from the software.",
      "Manually re-derive the profit figure from income minus expenses and confirm it matches.",
      "Confirm the Balance Sheet balances: Assets = Liabilities + Equity."
    ]},
    { label: "List every statutory filing that month's activity would trigger", how: [
      "Go through the Payroll, Corporate Tax and Other KRA Taxes modules and mark which taxes apply to what you entered — VAT, PAYE, WHT, and so on.",
      "Note the deadline for each one against the month you just closed.",
      "Write down, for each, what iTax return you'd file and what figure would go on it."
    ]}
  ]}
];


    const SCHEDULE_KEY = 'kenya-accountant-progress';
async function loadState(key) {
  try {
    const raw = await store.get(key);
    return raw ? JSON.parse(raw) : {};
  } catch (e) { return {}; }
}

// One renderer for both checklists. State keys are "groupIndex-taskIndex".
function createTracker(cfg) {
  const mount = $(cfg.mount);
  if (!mount) return;
  const key = (g, t) => g + '-' + t;

  mount.innerHTML = cfg.data.map((grp, gi) => `
    <div class="week${gi === 0 ? ' open' : ''}" data-group="${gi}">
      <div class="week-head">
        <div class="week-num">${gi + 1}</div>
        <h4>${cfg.groupName} ${gi + 1} — ${grp.title}</h4>
        <div class="week-check"></div>
        <div class="week-caret">&#9656;</div>
      </div>
      <div class="week-body">
        ${grp.tasks.map((t, ti) => {
          const k = key(gi, ti);
          const done = cfg.state[k];
          const steps = (t.how || []).map((h) => `<li>${h}</li>`).join('');
          return `<div class="task-row${done ? ' done' : ''}" data-key="${k}">
            <input type="checkbox" id="${cfg.mount}-chk-${k}"${done ? ' checked' : ''}>
            <div class="task-body">
              <label for="${cfg.mount}-chk-${k}">${t.label}</label>
              ${steps ? `<ol class="how-steps">${steps}</ol>` : ''}
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`).join('');

  function refresh() {
    let total = 0, done = 0;
    cfg.data.forEach((grp, gi) => {
      let d = 0;
      grp.tasks.forEach((_, ti) => { total++; if (cfg.state[key(gi, ti)]) { d++; done++; } });
      const el = mount.querySelector(`.week[data-group="${gi}"] .week-check`);
      if (el) el.textContent = `${d}/${grp.tasks.length}`;
    });
    $(cfg.labelId).textContent = `${done} / ${total} complete`;
    $(cfg.fillId).style.width = total ? `${(done / total * 100).toFixed(0)}%` : '0%';
  }

  mount.addEventListener('click', (e) => {
    const head = e.target.closest('.week-head');
    if (head) head.parentElement.classList.toggle('open');
  });
  mount.addEventListener('change', async (e) => {
    const row = e.target.closest('.task-row');
    if (!row) return;
    cfg.state[row.dataset.key] = e.target.checked;
    row.classList.toggle('done', e.target.checked);
    refresh();
    await store.set(cfg.storageKey, JSON.stringify(cfg.state));
  });

  refresh();
}


const MALL_ITEMS = [
  ['Rice 2kg', 380], ['Cooking oil 1L', 320], ['Sugar 2kg', 290], ['Maize flour 2kg', 190],
  ['Milk 500ml', 65], ['Bread', 60], ['Bath soap', 120], ['Tissue 10 pack', 450]
];

function initMall() {
  const demo = $('mallDemo');
  if (!demo) return;
  const preset = [[0, 2], [1, 1], [4, 3], ['', 0]];
  const options = '<option value="">— choose item —</option>' +
    MALL_ITEMS.map((it, i) => `<option value="${i}">${it[0]}</option>`).join('');

  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — PRICES EXCLUDE VAT · DISCOUNT 5% FROM 5,000 · 10% FROM 10,000</div>
    <div style="overflow-x:auto;"><table class="led">
      <tr><th>Item</th><th class="num">Unit price</th><th class="num">Qty</th><th class="num">Line total</th></tr>
      ${preset.map((_, i) => `<tr>
        <td><select data-mall-item="${i}">${options}</select></td>
        <td class="num" data-mall-price="${i}">—</td>
        <td class="num"><input type="number" min="0" step="1" value="${preset[i][1]}" data-mall-qty="${i}"></td>
        <td class="num" data-mall-line="${i}">0</td></tr>`).join('')}
    </table></div>
    <div class="calc-input-row" style="margin-top:12px;">
      <label for="mallCash">Cash tendered (KES)</label>
      <input type="number" id="mallCash" min="0" step="50" value="2000">
    </div>
    <div class="kpis">
      <div class="kpi"><div class="v" id="mallSub">0.00</div><div class="l">Subtotal</div></div>
      <div class="kpi"><div class="v" id="mallDisc">0.00</div><div class="l">Discount</div></div>
      <div class="kpi"><div class="v" id="mallVat">0.00</div><div class="l">VAT 16%</div></div>
      <div class="kpi"><div class="v" id="mallTotal">0.00</div><div class="l">Total to pay</div></div>
      <div class="kpi"><div class="v" id="mallChange">—</div><div class="l">Change</div></div>
    </div>`;

  preset.forEach((p, i) => { demo.querySelector(`[data-mall-item="${i}"]`).value = p[0]; });

  function calc() {
    let sub = 0;
    preset.forEach((_, i) => {
      const sel = demo.querySelector(`[data-mall-item="${i}"]`).value;
      const qty = Math.max(0, num(demo.querySelector(`[data-mall-qty="${i}"]`).value));
      const price = sel === '' ? 0 : MALL_ITEMS[Number(sel)][1];
      const line = price * qty;
      sub += line;
      demo.querySelector(`[data-mall-price="${i}"]`).textContent = sel === '' ? '—' : fmt(price);
      demo.querySelector(`[data-mall-line="${i}"]`).textContent = fmt(line);
    });
    const rate = sub >= 10000 ? 0.10 : sub >= 5000 ? 0.05 : 0;
    const disc = Math.round(sub * rate * 100) / 100;
    const vat = Math.round((sub - disc) * 0.16 * 100) / 100;
    const total = sub - disc + vat;
    const cash = num($('mallCash').value);
    $('mallSub').textContent = fmt2(sub);
    $('mallDisc').textContent = fmt2(disc);
    $('mallVat').textContent = fmt2(vat);
    $('mallTotal').textContent = fmt2(total);
    $('mallChange').textContent = cash <= 0 ? '—' : (cash >= total ? fmt2(cash - total) : 'Short ' + fmt2(total - cash));
  }
  demo.addEventListener('input', calc);
  demo.addEventListener('change', calc);
  calc();
}

/* Project 2 — grade sheet and poll */
function gradeOf(total) {
  return total >= 70 ? 'A' : total >= 60 ? 'B' : total >= 50 ? 'C' : total >= 40 ? 'D' : 'E';
}

function initGrades() {
  const demo = $('gradeDemo');
  if (!demo) return;
  const students = [['Amina', 24, 58], ['Brian', 18, 45], ['Cynthia', 27, 66], ['David', 12, 30], ['Esther', 21, 52]];
  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — GRADE SHEET (CAT OUT OF 30, EXAM OUT OF 70)</div>
    <div style="overflow-x:auto;"><table class="led">
      <tr><th>Student</th><th class="num">CAT /30</th><th class="num">Exam /70</th><th class="num">Total</th><th>Grade</th><th class="num">Rank</th></tr>
      ${students.map((s, i) => `<tr>
        <td>${s[0]}</td>
        <td class="num"><input type="number" min="0" max="30" value="${s[1]}" data-g-cat="${i}"></td>
        <td class="num"><input type="number" min="0" max="70" value="${s[2]}" data-g-exam="${i}"></td>
        <td class="num" data-g-total="${i}">0</td><td data-g-grade="${i}">-</td><td class="num" data-g-rank="${i}">-</td></tr>`).join('')}
    </table></div>
    <div class="kpis">
      <div class="kpi"><div class="v" id="gAvg">0</div><div class="l">Class average</div></div>
      <div class="kpi"><div class="v" id="gMax">0</div><div class="l">Highest mark</div></div>
      <div class="kpi"><div class="v" id="gPass">0%</div><div class="l">Pass rate (50 and above)</div></div>
    </div>`;

  function calc() {
    const totals = students.map((_, i) => {
      const cat = Math.min(30, Math.max(0, num(demo.querySelector(`[data-g-cat="${i}"]`).value)));
      const exam = Math.min(70, Math.max(0, num(demo.querySelector(`[data-g-exam="${i}"]`).value)));
      return cat + exam;
    });
    totals.forEach((t, i) => {
      demo.querySelector(`[data-g-total="${i}"]`).textContent = fmt(t);
      demo.querySelector(`[data-g-grade="${i}"]`).textContent = gradeOf(t);
      demo.querySelector(`[data-g-rank="${i}"]`).textContent = 1 + totals.filter((x) => x > t).length;
    });
    const sum = totals.reduce((a, b) => a + b, 0);
    $('gAvg').textContent = (sum / totals.length).toFixed(1);
    $('gMax').textContent = Math.max(...totals);
    $('gPass').textContent = Math.round(totals.filter((t) => t >= 50).length / totals.length * 100) + '%';
  }
  demo.addEventListener('input', calc);
  calc();
}

function initPoll() {
  const demo = $('pollDemo');
  if (!demo) return;
  const options = ['Excel', 'Power BI', 'SQL', 'Python'];
  const start = [12, 7, 5, 3];
  let votes = start.slice();

  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — POLL: WHICH TOOL DO YOU WANT TO LEARN NEXT?</div>
    <div id="pollBars"></div>
    <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;" id="pollBtns">
      ${options.map((o, i) => `<button class="btn" type="button" data-vote="${i}">Vote ${o}</button>`).join('')}
      <button class="btn" type="button" data-reset="1">Reset</button>
    </div>
    <div class="msg muted" id="pollTotal"></div>`;

  function render() {
    const total = votes.reduce((a, b) => a + b, 0);
    $('pollBars').innerHTML = options.map((o, i) => {
      const pct = total ? votes[i] / total * 100 : 0;
      return `<div class="bar-row"><div class="bar-label">${o}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
        <div class="bar-val">${votes[i]} · ${pct.toFixed(0)}%</div></div>`;
    }).join('');
    $('pollTotal').textContent = `Total responses: ${total}  (=SUM of COUNTIF results; each share = count / total)`;
  }
  $('pollBtns').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.reset) votes = start.slice();
    else votes[Number(b.dataset.vote)]++;
    render();
  });
  render();
}

/* Project 3 — quiz scoring board */
const QUIZ = [
  { q: 'Shortcut that turns a range into a Table', o: ['Ctrl+B', 'Ctrl+T', 'Ctrl+K'], a: 1 },
  { q: 'Which function replaces VLOOKUP in Microsoft 365?', o: ['SUMIF', 'TRIM', 'XLOOKUP'], a: 2 },
  { q: 'Which function counts cells that meet a condition?', o: ['COUNTIF', 'COUNTA', 'ROUND'], a: 0 },
  { q: 'PMT returns the…', o: ['Total interest', 'Tax due', 'Periodic loan payment'], a: 2 },
  { q: 'A PivotTable is used to…', o: ['Encrypt a file', 'Summarise data quickly', 'Send email'], a: 1 }
];

function initQuiz() {
  const demo = $('quizDemo');
  if (!demo) return;
  const board = [];

  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — ANSWER THE QUESTIONS, THEN ADD YOUR SCORE TO THE BOARD</div>
    <div style="overflow-x:auto;"><table class="led">
      <tr><th>#</th><th>Question</th><th>Your answer</th><th></th></tr>
      ${QUIZ.map((q, i) => `<tr><td>${i + 1}</td><td>${q.q}</td>
        <td><select data-quiz="${i}"><option value="">—</option>${q.o.map((o, oi) => `<option value="${oi}">${o}</option>`).join('')}</select></td>
        <td data-quiz-mark="${i}"></td></tr>`).join('')}
    </table></div>
    <div class="kpis">
      <div class="kpi"><div class="v" id="qScore">0 / ${QUIZ.length}</div><div class="l">Score =SUMPRODUCT(--(answers=key))</div></div>
      <div class="kpi"><div class="v" id="qPct">0%</div><div class="l">Percentage</div></div>
      <div class="kpi"><div class="v" id="qGrade">—</div><div class="l">Grade</div></div>
    </div>
    <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
      <input type="text" id="qName" placeholder="Your name" maxlength="30">
      <button class="btn primary" type="button" id="qAdd">Add to board</button>
      <button class="btn" type="button" id="qClear">Clear answers</button>
    </div>
    <div class="msg" id="qMsg"></div>
    <div id="qBoard"></div>`;

  function score() {
    let s = 0, answered = 0;
    QUIZ.forEach((q, i) => {
      const v = demo.querySelector(`[data-quiz="${i}"]`).value;
      const mark = demo.querySelector(`[data-quiz-mark="${i}"]`);
      if (v === '') { mark.textContent = ''; mark.className = ''; return; }
      answered++;
      const ok = Number(v) === q.a;
      if (ok) s++;
      mark.textContent = ok ? '✓' : '✗';
      mark.className = ok ? 'ok' : 'bad';
    });
    const pct = s / QUIZ.length;
    $('qScore').textContent = `${s} / ${QUIZ.length}`;
    $('qPct').textContent = Math.round(pct * 100) + '%';
    $('qGrade').textContent = answered === 0 ? '—' : pct >= 0.7 ? 'A' : pct >= 0.6 ? 'B' : pct >= 0.5 ? 'C' : 'Retake';
    return { s, answered };
  }

  function renderBoard() {
    if (!board.length) { $('qBoard').innerHTML = ''; return; }
    const sorted = board.slice().sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    $('qBoard').innerHTML = `<div class="code-label">Leaderboard — =SORTBY(tblResults, tblResults[Score], -1)</div>
      <table class="led"><tr><th class="num">Rank</th><th>Name</th><th class="num">Score</th></tr>
      ${sorted.map((r, i) => `<tr><td class="num">${i + 1}</td><td>${r.name.replace(/[<>&]/g, '')}</td><td class="num">${r.score} / ${QUIZ.length}</td></tr>`).join('')}</table>`;
  }

  demo.addEventListener('change', score);
  $('qAdd').addEventListener('click', () => {
    const name = $('qName').value.trim();
    const { s, answered } = score();
    const msg = $('qMsg');
    if (!name) { msg.textContent = 'Enter your name first.'; msg.className = 'msg bad'; return; }
    if (answered < QUIZ.length) { msg.textContent = 'Answer all questions before submitting.'; msg.className = 'msg bad'; return; }
    board.push({ name, score: s });
    $('qName').value = '';
    msg.textContent = 'Score added.'; msg.className = 'msg ok';
    renderBoard();
  });
  $('qClear').addEventListener('click', () => {
    QUIZ.forEach((_, i) => { demo.querySelector(`[data-quiz="${i}"]`).value = ''; });
    $('qMsg').textContent = '';
    score();
  });
  score();
}

/* Project 4 — clock */
function initClock() {
  const t = $('clockTime');
  if (!t) return;
  function tick() {
    const d = new Date();
    t.textContent = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    $('clockDate').textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  tick();
  setInterval(tick, 1000);
}

/* Project 5 — entry form */
function initEntryForm() {
  const demo = $('formDemo');
  if (!demo) return;
  const today = new Date().toISOString().slice(0, 10);
  const cats = ['Sales', 'Rent', 'Utilities', 'Transport', 'Salaries'];
  const entries = [
    { date: today, name: 'Wanjiku Stores', cat: 'Sales', amt: 15000 },
    { date: today, name: 'Office landlord', cat: 'Rent', amt: 40000 },
    { date: today, name: 'Matatu fare', cat: 'Transport', amt: 600 }
  ];

  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — DATA ENTRY FORM THAT FEEDS A TABLE</div>
    <div class="demo-grid">
      <div class="field"><label for="fDate">Date</label><input type="date" id="fDate" value="${today}"></div>
      <div class="field"><label for="fName">Name / description</label><input type="text" id="fName" maxlength="40"></div>
      <div class="field"><label for="fCat">Category</label><select id="fCat">${cats.map((c) => `<option>${c}</option>`).join('')}</select></div>
      <div class="field"><label for="fAmt">Amount (KES)</label><input type="number" id="fAmt" min="0" step="any"></div>
    </div>
    <button class="btn primary" type="button" id="fSubmit">Submit entry</button>
    <div class="msg" id="fMsg"></div>
    <div class="two-col">
      <div style="overflow-x:auto;"><table class="led" id="fTable"></table></div>
      <div style="overflow-x:auto;"><table class="led" id="fSummary"></table></div>
    </div>`;

  const safe = (s) => String(s).replace(/[<>&"]/g, '');

  function render() {
    $('fTable').innerHTML = `<tr><th>Date</th><th>Name</th><th>Category</th><th class="num">Amount</th></tr>` +
      entries.map((e) => `<tr><td>${e.date}</td><td>${safe(e.name)}</td><td>${e.cat}</td><td class="num">${fmt2(e.amt)}</td></tr>`).join('');
    const rows = cats.map((c) => {
      const total = entries.filter((e) => e.cat === c).reduce((a, e) => a + e.amt, 0);
      return `<tr><td>${c}</td><td class="num">${fmt2(total)}</td><td class="left muted small">=SUMIF(tblEntries[Category],"${c}",tblEntries[Amount])</td></tr>`;
    }).join('');
    const all = entries.reduce((a, e) => a + e.amt, 0);
    $('fSummary').innerHTML = `<tr><th>Category</th><th class="num">Total</th><th>Formula</th></tr>${rows}
      <tr class="total"><td>All (${entries.length} entries)</td><td class="num">${fmt2(all)}</td><td class="left muted small">=SUM(tblEntries[Amount])</td></tr>`;
  }

  $('fSubmit').addEventListener('click', () => {
    const name = $('fName').value.trim();
    const amt = parseFloat($('fAmt').value);
    const msg = $('fMsg');
    if (!name) { msg.textContent = 'Enter a name or description.'; msg.className = 'msg bad'; return; }
    if (!isFinite(amt) || amt <= 0) { msg.textContent = 'Amount must be a positive number.'; msg.className = 'msg bad'; return; }
    entries.push({ date: $('fDate').value || today, name, cat: $('fCat').value, amt });
    $('fName').value = ''; $('fAmt').value = '';
    msg.textContent = 'Entry added to the table.'; msg.className = 'msg ok';
    render();
  });
  render();
}

/* Project 6 — loan schedule */
function loanSchedule(P, annual, n, method) {
  const rows = [];
  let bal = P;
  if (method === 'flat') {
    const totalInt = P * (annual / 100) * (n / 12);
    const pay = (P + totalInt) / n;
    const intM = totalInt / n;
    const prin = P / n;
    for (let i = 1; i <= n; i++) {
      const open = bal;
      bal = Math.max(0, bal - prin);
      rows.push({ i, open, pay, int: intM, prin, close: bal });
    }
    return { pay, rows, totalInt };
  }
  const r = annual / 100 / 12;
  const pay = r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
  for (let i = 1; i <= n; i++) {
    const intr = bal * r;
    const prin = pay - intr;
    const close = Math.max(0, bal - prin);
    rows.push({ i, open: bal, pay, int: intr, prin, close });
    bal = close;
  }
  return { pay, rows, totalInt: rows.reduce((s, x) => s + x.int, 0) };
}

function initLoan() {
  const demo = $('loanDemo');
  if (!demo) return;
  let showAll = false;

  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — LOAN CALCULATOR AND REPAYMENT SCHEDULE</div>
    <div class="demo-grid">
      <div class="field"><label for="lP">Principal (KES)</label><input type="number" id="lP" value="500000" min="0" step="10000"></div>
      <div class="field"><label for="lR">Annual interest rate (%)</label><input type="number" id="lR" value="14" min="0" step="0.5"></div>
      <div class="field"><label for="lN">Months</label><input type="number" id="lN" value="24" min="1" max="360" step="1"></div>
      <div class="field"><label for="lM">Interest method</label>
        <select id="lM"><option value="reducing">Reducing balance</option><option value="flat">Flat rate</option></select></div>
    </div>
    <div class="kpis">
      <div class="kpi"><div class="v" id="lPay">0</div><div class="l">Monthly instalment</div></div>
      <div class="kpi"><div class="v" id="lInt">0</div><div class="l">Total interest</div></div>
      <div class="kpi"><div class="v" id="lTot">0</div><div class="l">Total repayment</div></div>
    </div>
    <div class="msg" id="lMsg"></div>
    <div style="overflow-x:auto;"><table class="led" id="lTable"></table></div>
    <button class="btn" type="button" id="lToggle">Show full schedule</button>`;

  function render() {
    const P = num($('lP').value), a = num($('lR').value), n = Math.round(num($('lN').value));
    const msg = $('lMsg');
    if (P <= 0 || n < 1 || n > 360 || a < 0) {
      msg.textContent = 'Enter a principal above 0, a rate of 0 or more, and 1 to 360 months.'; msg.className = 'msg bad';
      $('lTable').innerHTML = '';
      return;
    }
    msg.textContent = ''; msg.className = 'msg';
    const s = loanSchedule(P, a, n, $('lM').value);
    $('lPay').textContent = fmt(s.pay);
    $('lInt').textContent = fmt(s.totalInt);
    $('lTot').textContent = fmt(P + s.totalInt);
    const shown = showAll ? s.rows : s.rows.slice(0, 12);
    $('lTable').innerHTML = `<tr><th class="num">#</th><th class="num">Opening</th><th class="num">Instalment</th><th class="num">Interest</th><th class="num">Principal</th><th class="num">Closing</th></tr>` +
      shown.map((r) => `<tr><td class="num">${r.i}</td><td class="num">${fmt(r.open)}</td><td class="num">${fmt(r.pay)}</td><td class="num">${fmt(r.int)}</td><td class="num">${fmt(r.prin)}</td><td class="num">${fmt(r.close)}</td></tr>`).join('');
    $('lToggle').textContent = showAll ? 'Show first 12 months' : `Show full schedule (${s.rows.length} months)`;
    $('lToggle').style.display = s.rows.length > 12 ? '' : 'none';
  }
  demo.addEventListener('input', render);
  demo.addEventListener('change', render);
  $('lToggle').addEventListener('click', () => { showAll = !showAll; render(); });
  render();
}

/* Project 7 — database search and dependent dropdown */
const DB_ROWS = [
  ['CL0001', 'Wanjiku Traders', 'Nairobi', 'Westlands', 'Active', 45000],
  ['CL0002', 'Otieno Hardware', 'Kisumu', 'Kondele', 'Active', 120000],
  ['CL0003', 'Mwangi Supplies', 'Nakuru', 'Lanet', 'Overdue', 78500],
  ['CL0004', 'Coastal Fresh Ltd', 'Mombasa', 'Nyali', 'Active', 0],
  ['CL0005', 'Achieng Fabrics', 'Kisumu', 'Milimani', 'Overdue', 32000],
  ['CL0006', 'Kamau and Sons', 'Nairobi', 'Embakasi', 'Closed', 0],
  ['CL0007', 'Baraka Logistics', 'Mombasa', 'Changamwe', 'Active', 210000],
  ['CL0008', 'Njeri Boutique', 'Nairobi', 'Kasarani', 'Overdue', 18750]
];
const TOWNS = {
  Nairobi: ['Westlands', 'Kasarani', 'Embakasi'],
  Mombasa: ['Nyali', 'Likoni', 'Changamwe'],
  Kisumu: ['Milimani', 'Kondele', 'Nyalenda'],
  Nakuru: ['Section 58', 'Lanet', 'Bahati']
};

function initDatabase() {
  const demo = $('dbDemo');
  if (!demo) return;
  const counties = Object.keys(TOWNS);

  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — SEARCH, FILTER AND DEPENDENT DROPDOWN</div>
    <div class="demo-grid">
      <div class="field"><label for="dbQ">Search name</label><input type="text" id="dbQ" placeholder="e.g. trad"></div>
      <div class="field"><label for="dbS">Status</label>
        <select id="dbS"><option>All</option><option>Active</option><option>Overdue</option><option>Closed</option></select></div>
      <div class="field"><label for="dbC">County</label>
        <select id="dbC"><option>All</option>${counties.map((c) => `<option>${c}</option>`).join('')}</select></div>
    </div>
    <div style="overflow-x:auto;"><table class="led" id="dbTable"></table></div>
    <div class="msg muted" id="dbCount"></div>
    <div class="demo-title" style="margin-top:14px;">DEPENDENT DROPDOWN — PICK A COUNTY, THEN A TOWN</div>
    <div class="demo-grid">
      <div class="field"><label for="ddC">County</label>
        <select id="ddC"><option value="">— choose —</option>${counties.map((c) => `<option>${c}</option>`).join('')}</select></div>
      <div class="field"><label for="ddT">Town</label><select id="ddT" disabled><option>— choose county first —</option></select></div>
    </div>`;

  function render() {
    const q = $('dbQ').value.trim().toLowerCase();
    const st = $('dbS').value, co = $('dbC').value;
    const rows = DB_ROWS.filter((r) =>
      (!q || r[1].toLowerCase().includes(q)) && (st === 'All' || r[4] === st) && (co === 'All' || r[2] === co));
    $('dbTable').innerHTML = `<tr><th>ID</th><th>Name</th><th>County</th><th>Town</th><th>Status</th><th class="num">Balance</th></tr>` +
      (rows.length
        ? rows.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td class="num">${fmt(r[5])}</td></tr>`).join('')
        : `<tr><td colspan="6" class="muted">No match</td></tr>`);
    const bal = rows.reduce((a, r) => a + r[5], 0);
    $('dbCount').textContent = `Showing ${rows.length} of ${DB_ROWS.length} records · balance KES ${fmt(bal)}  (=ROWS(result) and =SUM of the Balance column)`;
  }
  ['dbQ', 'dbS', 'dbC'].forEach((id) => $(id).addEventListener('input', render));

  $('ddC').addEventListener('change', () => {
    const c = $('ddC').value;
    const t = $('ddT');
    if (!c) { t.disabled = true; t.innerHTML = '<option>— choose county first —</option>'; return; }
    t.disabled = false;
    t.innerHTML = TOWNS[c].map((x) => `<option>${x}</option>`).join('');
  });
  render();
}

/* Financial analysis — ratio calculator */
const RATIO_INPUTS = [
  ['ca', 'Current assets', 1200000], ['inv', 'Inventory', 300000], ['cl', 'Current liabilities', 800000],
  ['rev', 'Revenue', 5000000], ['cogs', 'Cost of sales', 3200000], ['np', 'Net profit', 450000],
  ['ar', 'Receivables', 600000], ['ap', 'Payables', 500000], ['eq', 'Equity', 2500000]
];
const RATIOS = [
  ['Current ratio', '=B2/B4', (v) => v.ca / v.cl, 'x'],
  ['Quick ratio', '=(B2-B3)/B4', (v) => (v.ca - v.inv) / v.cl, 'x'],
  ['Gross margin', '=(B5-B6)/B5', (v) => (v.rev - v.cogs) / v.rev, '%'],
  ['Net margin', '=B7/B5', (v) => v.np / v.rev, '%'],
  ['Return on equity', '=B7/B10', (v) => v.np / v.eq, '%'],
  ['Debtor days', '=B8/B5*365', (v) => v.ar / v.rev * 365, 'd'],
  ['Creditor days', '=B9/B6*365', (v) => v.ap / v.cogs * 365, 'd'],
  ['Inventory days', '=B3/B6*365', (v) => v.inv / v.cogs * 365, 'd']
];

function initRatios() {
  const demo = $('ratioDemo');
  if (!demo) return;
  demo.innerHTML = `
    <div class="demo-title">LIVE DEMO — FINANCIAL RATIO CALCULATOR (KES)</div>
    <div class="demo-grid">
      ${RATIO_INPUTS.map((r, i) => `<div class="field"><label for="rt-${r[0]}">B${i + 2} · ${r[1]}</label>
        <input type="number" id="rt-${r[0]}" value="${r[2]}" min="0" step="10000"></div>`).join('')}
    </div>
    <div style="overflow-x:auto;"><table class="led" id="ratioTable"></table></div>`;

  function calc() {
    const v = {};
    RATIO_INPUTS.forEach((r) => { v[r[0]] = num($('rt-' + r[0]).value); });
    $('ratioTable').innerHTML = `<tr><th>Ratio</th><th class="num">Result</th><th>Excel formula</th></tr>` +
      RATIOS.map((r) => {
        const x = r[2](v);
        let out = '—';
        if (isFinite(x)) out = r[3] === 'x' ? x.toFixed(2) + 'x' : r[3] === '%' ? (x * 100).toFixed(1) + '%' : Math.round(x) + ' days';
        return `<tr><td>${r[0]}</td><td class="num">${out}</td><td class="left"><code class="f">${r[1]}</code></td></tr>`;
      }).join('');
  }
  demo.addEventListener('input', calc);
  calc();
}


/* ---------- Journal entry form (debit / credit with balance check) ---------- */
const COA = [
  ['Assets', ['Cash in Hand', 'Cash at Bank', 'M-Pesa Float', 'Accounts Receivable', 'Inventory', 'Prepaid Expenses', 'VAT Input (Recoverable)', 'Equipment', 'Motor Vehicles']],
  ['Contra assets', ['Accumulated Depreciation']],
  ['Liabilities', ['Accounts Payable', 'VAT Output (Payable)', 'PAYE Payable', 'NSSF Payable', 'SHIF Payable', 'Housing Levy Payable', 'Accrued Expenses', 'Bank Loan']],
  ['Equity', ["Owner's Capital", 'Drawings', 'Retained Earnings']],
  ['Income', ['Sales Revenue', 'Service Income', 'Interest Income', 'Other Income']],
  ['Expenses', ['Cost of Sales', 'Rent Expense', 'Salaries Expense', 'Utilities Expense', 'Transport Expense', 'Depreciation Expense', 'Bad Debt Expense', 'Bank Charges', 'Interest Expense']]
];
const COA_ORDER = COA.reduce((a, g) => a.concat(g[1]), []);

function initJournal() {
  const root = $('journalDemo');
  if (!root) return;
  const KEY = 'ledger-journal-v1';
  const today = new Date().toISOString().slice(0, 10);
  const blank = () => ({ acc: '', dr: '', cr: '' });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const r2 = (n) => Math.round(n * 100) / 100;
  let lines = [blank(), blank()];
  let posted = [];
  let clearArmed = false;

  try { posted = JSON.parse(localStorage.getItem(KEY) || '[]'); if (!Array.isArray(posted)) posted = []; } catch (e) { posted = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(posted)); } catch (e) { /* storage blocked */ } };

  const options = (sel) => '<option value="">— choose account —</option>' +
    COA.map((g) => `<optgroup label="${g[0]}">${g[1].map((a) => `<option${a === sel ? ' selected' : ''}>${esc(a)}</option>`).join('')}</optgroup>`).join('');

  root.innerHTML = `
    <div class="demo-title">NEW JOURNAL ENTRY — DEBITS MUST EQUAL CREDITS BEFORE YOU CAN POST</div>
    <div class="demo-grid">
      <div class="field"><label for="jDate">Date</label><input type="date" id="jDate" value="${today}"></div>
      <div class="field"><label for="jRef">Reference (optional)</label><input type="text" id="jRef" maxlength="20" placeholder="e.g. INV-001"></div>
      <div class="field" style="grid-column: span 2;"><label for="jNarr">Narration</label><input type="text" id="jNarr" maxlength="90" placeholder="e.g. Sold goods on credit to Wanjiku Stores"></div>
    </div>
    <div style="overflow-x:auto;"><table class="led" id="jLines"></table></div>
    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
      <button class="btn" type="button" id="jAdd">+ Add line</button>
      <button class="btn" type="button" id="jExample">Load example (sale on credit with VAT)</button>
    </div>
    <div class="kpis">
      <div class="kpi"><div class="v" id="jDr">0.00</div><div class="l">Total debit</div></div>
      <div class="kpi"><div class="v" id="jCr">0.00</div><div class="l">Total credit</div></div>
      <div class="kpi"><div class="v" id="jDiff">0.00</div><div class="l">Difference</div></div>
    </div>
    <div class="msg" id="jMsg"></div>
    <button class="btn primary" type="button" id="jPost" disabled>Post entry to journal</button>`;

  const tbl = $('jLines');

  function renderLines() {
    tbl.innerHTML = `<tr><th>Account</th><th class="num">Debit (KES)</th><th class="num">Credit (KES)</th><th></th></tr>` +
      lines.map((l, i) => `<tr data-i="${i}">
        <td><select data-f="acc" aria-label="Account, line ${i + 1}">${options(l.acc)}</select></td>
        <td class="num"><input type="number" min="0" step="any" data-f="dr" value="${l.dr}" aria-label="Debit, line ${i + 1}"></td>
        <td class="num"><input type="number" min="0" step="any" data-f="cr" value="${l.cr}" aria-label="Credit, line ${i + 1}"></td>
        <td><button class="btn" type="button" data-rm="${i}" aria-label="Remove line ${i + 1}"${lines.length <= 2 ? ' disabled' : ''}>&times;</button></td>
      </tr>`).join('');
  }

  function check() {
    const used = lines.filter((l) => l.acc || l.dr !== '' || l.cr !== '');
    let dr = 0, cr = 0, problem = '';
    used.forEach((l, i) => {
      const d = num(l.dr), c = num(l.cr);
      dr += d; cr += c;
      if (!problem) {
        if (!l.acc) problem = 'Choose an account for every line that has an amount.';
        else if (d > 0 && c > 0) problem = `Line with ${l.acc} has both a debit and a credit — use one side per line.`;
        else if (d <= 0 && c <= 0) problem = `Enter a debit or a credit amount for ${l.acc}.`;
      }
    });
    dr = r2(dr); cr = r2(cr);
    const diff = r2(dr - cr);
    let ok = false, msg = '', cls = 'msg';
    if (!used.length) { msg = 'Add at least two lines — one debit and one credit.'; }
    else if (problem) { msg = problem; cls = 'msg bad'; }
    else if (used.length < 2 || !used.some((l) => num(l.dr) > 0) || !used.some((l) => num(l.cr) > 0)) { msg = 'An entry needs at least one debit line and one credit line.'; cls = 'msg bad'; }
    else if (diff !== 0) { msg = `Out of balance by KES ${fmt2(Math.abs(diff))} — ${diff > 0 ? 'debits exceed credits' : 'credits exceed debits'}.`; cls = 'msg bad'; }
    else { ok = true; msg = 'Balanced — total debits equal total credits. Ready to post.'; cls = 'msg ok'; }
    return { used, dr, cr, diff, ok, msg, cls };
  }

  function updateTotals() {
    const c = check();
    $('jDr').textContent = fmt2(c.dr);
    $('jCr').textContent = fmt2(c.cr);
    $('jDiff').textContent = fmt2(Math.abs(c.diff));
    $('jMsg').textContent = c.msg;
    $('jMsg').className = c.cls;
    $('jPost').disabled = !c.ok;
    return c;
  }

  tbl.addEventListener('input', (e) => {
    const row = e.target.closest('tr[data-i]');
    if (!row) return;
    const i = +row.dataset.i, f = e.target.dataset.f;
    lines[i][f] = e.target.value;
    // One side per line: typing in Debit clears Credit and the other way round.
    if (f === 'dr' && e.target.value !== '') { lines[i].cr = ''; row.querySelector('[data-f="cr"]').value = ''; }
    if (f === 'cr' && e.target.value !== '') { lines[i].dr = ''; row.querySelector('[data-f="dr"]').value = ''; }
    updateTotals();
  });
  tbl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-rm]');
    if (!b || lines.length <= 2) return;
    lines.splice(+b.dataset.rm, 1);
    renderLines(); updateTotals();
  });
  $('jAdd').addEventListener('click', () => { lines.push(blank()); renderLines(); updateTotals(); });
  $('jExample').addEventListener('click', () => {
    lines = [
      { acc: 'Accounts Receivable', dr: '116000', cr: '' },
      { acc: 'Sales Revenue', dr: '', cr: '100000' },
      { acc: 'VAT Output (Payable)', dr: '', cr: '16000' }
    ];
    $('jNarr').value = 'Sold goods on credit to Wanjiku Stores (VAT 16%)';
    $('jRef').value = 'INV-001';
    renderLines(); updateTotals();
  });

  $('jPost').addEventListener('click', () => {
    const c = check();
    if (!c.ok) { updateTotals(); return; }
    posted.push({
      id: Date.now(), date: $('jDate').value || today, ref: $('jRef').value.trim(), narr: $('jNarr').value.trim(),
      lines: c.used.map((l) => ({ acc: l.acc, dr: r2(num(l.dr)), cr: r2(num(l.cr)) }))
    });
    save();
    lines = [blank(), blank()];
    $('jNarr').value = ''; $('jRef').value = '';
    renderLines(); updateTotals();
    $('jMsg').textContent = 'Entry posted. See the journal and trial balance below.';
    $('jMsg').className = 'msg ok';
    renderBook();
  });

  /* Journal book and trial balance (outside the form, same module) */
  function renderBook() {
    const book = $('journalBook'), tb = $('journalTB');
    if (!book || !tb) return;
    if (!posted.length) {
      book.innerHTML = '<p class="muted">No entries posted yet. Post your first entry above, or load the example.</p>';
      tb.innerHTML = '<p class="muted">The trial balance builds itself from posted entries.</p>';
      return;
    }
    book.innerHTML = `<div style="overflow-x:auto;"><table class="led">
      <tr><th>Date</th><th>Account and narration</th><th class="num">Debit</th><th class="num">Credit</th><th></th></tr>` +
      posted.map((e) => {
        const dr = e.lines.filter((l) => l.dr > 0), cr = e.lines.filter((l) => l.cr > 0);
        const rows = dr.map((l) => `<tr><td></td><td>${esc(l.acc)}</td><td class="num">${fmt2(l.dr)}</td><td class="num"></td><td></td></tr>`)
          .concat(cr.map((l) => `<tr><td></td><td style="padding-left:28px;">${esc(l.acc)}</td><td class="num"></td><td class="num">${fmt2(l.cr)}</td><td></td></tr>`));
        rows[0] = rows[0].replace('<td></td>', `<td>${esc(e.date)}${e.ref ? '<br><span class="small muted">' + esc(e.ref) + '</span>' : ''}</td>`);
        const narr = `<tr><td></td><td class="small muted" style="font-style:italic;">${esc(e.narr || '(no narration)')}</td><td></td><td></td><td><button class="btn" type="button" data-del="${e.id}" aria-label="Delete entry">Delete</button></td></tr>`;
        return rows.join('') + narr;
      }).join('') + '</table></div>';

    const bal = {};
    posted.forEach((e) => e.lines.forEach((l) => { bal[l.acc] = (bal[l.acc] || 0) + l.dr - l.cr; }));
    const accts = Object.keys(bal).sort((a, b) => (COA_ORDER.indexOf(a) - COA_ORDER.indexOf(b)));
    let tDr = 0, tCr = 0;
    const rows = accts.map((a) => {
      const v = r2(bal[a]);
      if (v >= 0) tDr += v; else tCr += -v;
      return `<tr><td>${esc(a)}</td><td class="num">${v > 0 ? fmt2(v) : ''}</td><td class="num">${v < 0 ? fmt2(-v) : ''}</td></tr>`;
    }).join('');
    tDr = r2(tDr); tCr = r2(tCr);
    tb.innerHTML = `<div style="overflow-x:auto;"><table class="led">
      <tr><th>Account</th><th class="num">Debit</th><th class="num">Credit</th></tr>${rows}
      <tr class="total"><td>Total</td><td class="num">${fmt2(tDr)}</td><td class="num">${fmt2(tCr)}</td></tr></table></div>
      <div class="msg ${tDr === tCr ? 'ok' : 'bad'}">${tDr === tCr ? 'Trial balance agrees — total debits equal total credits.' : 'Trial balance does not agree.'}</div>
      <button class="btn" type="button" id="jClear" style="margin-top:8px;">Clear all entries</button>`;
    const clr = $('jClear');
    clr.addEventListener('click', () => {
      if (!clearArmed) {
        clearArmed = true; clr.textContent = 'Click again to confirm — this deletes every entry';
        setTimeout(() => { clearArmed = false; const b = $('jClear'); if (b) b.textContent = 'Clear all entries'; }, 3500);
        return;
      }
      clearArmed = false; posted = []; save(); renderBook();
    });
  }
  const bookEl = $('journalBook');
  if (bookEl) bookEl.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-del]');
    if (!b) return;
    posted = posted.filter((x) => String(x.id) !== b.dataset.del);
    save(); renderBook();
  });

  renderLines(); updateTotals(); renderBook();
}

/* ---------- Notes and progress (per new module) ---------- */
const NOTES_KEY = 'ledger-module-notes-v1';
const STATUS_LABELS = { none: 'Not started', learning: 'In progress', review: 'Needs revision', done: 'Completed' };
const NOTE_MODULES = ['loan', 'journal', 'schedule', 'bookkeeping', 'systems', 'formulas', 'advanced', 'projects', 'career', 'resources'];
let notesData = {};
let notesTimer = null;

const escHtml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmtWhen = (ts) => new Date(ts).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
const navBtn = (id) => document.querySelector(`.nav-item[data-module="${id}"]`);
const moduleTitle = (id) => {
  const b = navBtn(id);
  const t = b && b.querySelector('span.truncate');
  return t ? t.textContent.trim() : id;
};
const openModule = (id) => { const b = navBtn(id); if (b) b.click(); };

function saveNotesSoon() {
  clearTimeout(notesTimer);
  notesTimer = setTimeout(() => { try { localStorage.setItem(NOTES_KEY, JSON.stringify(notesData)); } catch (e) { /* blocked */ } }, 400);
}

function renderProgress() {
  const table = $('progressTable');
  if (!table) return;
  const done = NOTE_MODULES.filter((id) => (notesData[id] || {}).status === 'done').length;
  $('notesLabel').textContent = `${done} / ${NOTE_MODULES.length} modules completed`;
  $('notesFill').style.width = `${(done / NOTE_MODULES.length * 100).toFixed(0)}%`;
  table.innerHTML = `<tr><th>Module</th><th>Status</th><th>Last updated</th><th>My notes</th></tr>` +
    NOTE_MODULES.map((id) => {
      const n = notesData[id] || {};
      const st = n.status || 'none';
      const text = (n.text || '').trim().replace(/\s+/g, ' ');
      const excerpt = text ? escHtml(text.length > 110 ? text.slice(0, 110) + '…' : text) : '<span class="muted">No notes yet</span>';
      return `<tr><td><button class="link" type="button" data-open="${id}">${escHtml(moduleTitle(id))}</button></td>
        <td><span class="status-chip ${st}">${STATUS_LABELS[st]}</span></td>
        <td class="small muted">${n.updated ? fmtWhen(n.updated) : '—'}</td>
        <td class="note-excerpt">${excerpt}</td></tr>`;
    }).join('');
}

function initNotes() {
  try { notesData = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}') || {}; } catch (e) { notesData = {}; }

  NOTE_MODULES.forEach((id) => {
    const panel = $('module-' + id);
    if (!panel) return;
    const n = notesData[id] || {};
    const card = document.createElement('div');
    card.className = 'card notes-card';
    card.innerHTML = `
      <h3>My notes — ${escHtml(moduleTitle(id))}</h3>
      <div class="notes-row">
        <label>Status
          <select>${Object.keys(STATUS_LABELS).map((k) => `<option value="${k}">${STATUS_LABELS[k]}</option>`).join('')}</select>
        </label>
        <span class="notes-saved">${n.updated ? 'Saved ' + fmtWhen(n.updated) : ''}</span>
      </div>
      <textarea placeholder="Write what you learned in this module, questions to revisit, and what to practise next…"></textarea>`;
    const sel = card.querySelector('select'), ta = card.querySelector('textarea'), saved = card.querySelector('.notes-saved');
    sel.value = n.status || 'none';
    ta.value = n.text || '';
    const update = () => {
      notesData[id] = { text: ta.value, status: sel.value, updated: Date.now() };
      saved.textContent = 'Saved ' + fmtWhen(notesData[id].updated);
      saveNotesSoon();
      renderProgress();
    };
    ta.addEventListener('input', update);
    sel.addEventListener('change', update);
    panel.appendChild(card);
  });

  const table = $('progressTable');
  if (table) table.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-open]');
    if (b) openModule(b.dataset.open);
  });
  const dl = $('notesDownload');
  if (dl) dl.addEventListener('click', () => {
    const out = ['THE LEDGER — MY NOTES', 'Exported ' + fmtWhen(Date.now()), ''];
    NOTE_MODULES.forEach((id) => {
      const n = notesData[id] || {};
      out.push('== ' + moduleTitle(id) + ' ==', 'Status: ' + STATUS_LABELS[n.status || 'none'], (n.text || '(no notes)').trim(), '');
    });
    const url = URL.createObjectURL(new Blob([out.join('\n')], { type: 'text/plain' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'my-ledger-notes.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  renderProgress();
}

/* ---------- Study theme toggle (light / dark for the study modules) ---------- */
function initStudyTheme() {
  const THEME_KEY = 'ledger-study-theme';
  const btn = $('studyThemeBtn');
  const apply = (t) => {
    document.body.classList.toggle('lg-dark', t === 'dark');
    if (btn) btn.innerHTML = t === 'dark' ? '&#9728; Light mode' : '&#9789; Dark mode';
  };
  let cur = 'light';
  try { cur = localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { /* blocked */ }
  apply(cur);
  if (btn) btn.addEventListener('click', () => {
    cur = document.body.classList.contains('lg-dark') ? 'light' : 'dark';
    apply(cur);
    try { localStorage.setItem(THEME_KEY, cur); } catch (e) { /* blocked */ }
  });
}

/* In-page links that jump to another module */
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-goto]');
  if (g) openModule(g.dataset.goto);
});

    (async function start() {
      const progress = await loadState(SCHEDULE_KEY);
      createTracker({
        mount: 'weekList', data: scheduleData, state: progress, storageKey: SCHEDULE_KEY,
        groupName: 'Week', labelId: 'progressLabel', fillId: 'progressFill'
      });
      initMall(); initGrades(); initPoll(); initQuiz(); initClock(); initEntryForm();
      initLoan(); initDatabase(); initRatios(); initJournal();
      initNotes(); initStudyTheme();
    })();
  })();
  

/* ===== Install button: a floating "Install app" pill that appears only when the browser says the app can be installed
   (Chrome / Edge / Android). Hidden once installed or dismissed for the session. ===== */
(function () {
  var dp = null, btn = null;
  function standalone() { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  function hide() { if (btn && btn.parentNode) btn.parentNode.removeChild(btn); btn = null; }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); dp = e;
    if (standalone() || btn) return;
    try { if (sessionStorage.getItem('kra_install_hidden')) return; } catch (x) {}
    btn = document.createElement('div');
    btn.setAttribute('role', 'button');
    btn.title = 'Install KRA & Accounting Formula Mastery';
    btn.style.cssText = 'position:fixed;right:16px;bottom:76px;z-index:2147483000;display:flex;align-items:center;gap:6px;background:#107C41;color:#fff;border-radius:999px;padding:9px 8px 9px 16px;font:700 13px system-ui,Segoe UI,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.28);cursor:pointer';
    btn.innerHTML = '<span>\u2B07 Install app</span><span data-x="1" title="Dismiss" style="padding:0 8px;opacity:.75;font-size:16px;line-height:1">&times;</span>';
    btn.addEventListener('click', function (ev) {
      if (ev.target && ev.target.getAttribute && ev.target.getAttribute('data-x')) { try { sessionStorage.setItem('kra_install_hidden', '1'); } catch (x) {} hide(); return; }
      if (!dp) return;
      dp.prompt();
      dp.userChoice.then(function () { dp = null; hide(); }, function () {});
    });
    (document.body || document.documentElement).appendChild(btn);
  });
  window.addEventListener('appinstalled', hide);
})();
