document.addEventListener('DOMContentLoaded', () => {
  let selectedDuration = '30d';
  let selectedEdition = 'rust';

  const durationBtns = document.querySelectorAll('.duration-btn');
  const priceNodeVal = document.getElementById('price-node-val');
  const priceNodePeriod = document.getElementById('price-node-period');
  const priceRustVal = document.getElementById('price-rust-val');
  const priceRustPeriod = document.getElementById('price-rust-period');

  const orderModalOverlay = document.getElementById('order-modal-overlay');
  const radioEditionNode = document.getElementById('radio-edition-node');
  const radioEditionRust = document.getElementById('radio-edition-rust');
  const orderDurationSelect = document.getElementById('order-duration');
  const orderClientNick = document.getElementById('order-client-nick');
  const orderClientEmail = document.getElementById('order-client-email');
  const orderHwid = document.getElementById('order-hwid');
  const btnPasteOrderHwid = document.getElementById('btn-paste-order-hwid');
  const btnPayStripe = document.getElementById('btn-pay-stripe');
  const btnPayStripeLabel = document.getElementById('btn-pay-stripe-label');
  const stripeLoadingMsg = document.getElementById('stripe-loading-msg');
  const orderSummaryLabel = document.getElementById('order-summary-label');
  const orderSummaryPrice = document.getElementById('order-summary-price');
  const orderFormError = document.getElementById('order-form-error');
  const orderFormErrorText = document.getElementById('order-form-error-text');

  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const mobileNavDrawer = document.getElementById('mobile-nav-drawer');
  const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');
  const orderLegalConsent = document.getElementById('order-legal-consent');

  const legalModalOverlay = document.getElementById('legal-modal-overlay');
  const legalModalTitle = document.getElementById('legal-modal-title');
  const legalModalBody = document.getElementById('legal-modal-body');
  const btnCloseLegal = document.getElementById('btn-close-legal');
  const legalTabBtns = document.querySelectorAll('.legal-tab-btn');

  const periodLabels = {
    '1d': '/ za 1 dzień',
    '7d': '/ za 7 dni',
    '30d': '/ za 30 dni',
    '365d': '/ za 1 rok',
    'lifetime': '(bezterminowo)'
  };

  const periodShortNames = {
    '1d': '1 Dzień',
    '7d': '7 Dni',
    '30d': '30 Dni',
    '365d': '365 Dni',
    'lifetime': 'Lifetime'
  };

  const fallbackPrices = {
    node: {
      '1d': '2.50 PLN',
      '7d': '5 PLN',
      '30d': '10 PLN',
      '365d': '37.50 PLN',
      'lifetime': '75 PLN'
    },
    rust: {
      '1d': '5 PLN',
      '7d': '10 PLN',
      '30d': '20 PLN',
      '365d': '75 PLN',
      'lifetime': '150 PLN'
    }
  };

  function getContactConfig() {
    const cfg = (typeof SHOP_CONFIG !== 'undefined' && SHOP_CONFIG.contact) ? SHOP_CONFIG.contact : {};
    return {
      authorName: cfg.authorName || 'VectorMc Team',
      sellerInfo: cfg.sellerInfo || 'VectorMc Team – sprzedaż cyfrowych licencji oprogramowania',
      email: cfg.email || 'kontakt@vectormc.pl',
      discordServerInvite: cfg.discordServerInvite || 'https://discord.gg/KyvwQR3mU',
      ticketChannel: cfg.ticketChannel || 'ticket-bot',
      telegram: cfg.telegram || '@VectorMcBot'
    };
  }

  function hydrateContactInfo() {
    const c = getContactConfig();
    const sellerEl = document.getElementById('footer-seller-info');
    const emailLink = document.getElementById('footer-email-link');
    const emailText = document.getElementById('footer-email-text');
    const tgLink = document.getElementById('footer-telegram-link');
    const tgText = document.getElementById('footer-telegram-text');

    if (sellerEl) sellerEl.textContent = c.sellerInfo;
    if (emailLink) emailLink.setAttribute('href', 'mailto:' + c.email);
    if (emailText) emailText.textContent = 'E-mail: ' + c.email;
    if (tgLink && c.telegram) {
      tgLink.setAttribute('href', 'https://t.me/' + c.telegram.replace(/^@/, ''));
    }
    if (tgText && c.telegram) tgText.textContent = 'Telegram: ' + c.telegram;
  }

  function getPriceFor(edition, dur) {
    const cfg = (typeof SHOP_CONFIG !== 'undefined') ? SHOP_CONFIG : null;
    if (edition === 'node') {
      return (cfg && cfg.nodeEdition && cfg.nodeEdition.prices && cfg.nodeEdition.prices[dur])
        ? cfg.nodeEdition.prices[dur]
        : (fallbackPrices.node[dur] || '10 PLN');
    }
    return (cfg && cfg.rustEdition && cfg.rustEdition.prices && cfg.rustEdition.prices[dur])
      ? cfg.rustEdition.prices[dur]
      : (fallbackPrices.rust[dur] || '20 PLN');
  }

  function updateOrderSummary() {
    const price = getPriceFor(selectedEdition, selectedDuration);
    const editionLabel = selectedEdition === 'rust'
      ? 'VectorMc PRO (Rust)'
      : 'VectorMc Standard (Node.js)';
    const durLabel = periodShortNames[selectedDuration] || selectedDuration;

    if (orderSummaryLabel) {
      orderSummaryLabel.textContent = `${editionLabel} • ${durLabel}`;
    }
    if (orderSummaryPrice) {
      orderSummaryPrice.textContent = price;
    }
    if (btnPayStripeLabel) {
      btnPayStripeLabel.textContent = `ZAPŁAĆ ${price} PRZEZ STRIPE (BLIK / KARTA)`;
    }
  }

  function showOrderError(msg) {
    if (orderFormError && orderFormErrorText) {
      orderFormErrorText.textContent = msg;
      orderFormError.classList.add('is-visible');
    }
  }

  function clearOrderError() {
    if (orderFormError) {
      orderFormError.classList.remove('is-visible');
    }
  }

  function updatePricingCards(dur) {
    selectedDuration = dur;

    durationBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.duration === dur);
    });

    const nodePrice = getPriceFor('node', dur);
    const rustPrice = getPriceFor('rust', dur);
    const periodText = periodLabels[dur] || '';

    if (priceNodeVal) priceNodeVal.textContent = nodePrice;
    if (priceNodePeriod) priceNodePeriod.textContent = periodText;

    if (priceRustVal) priceRustVal.textContent = rustPrice;
    if (priceRustPeriod) priceRustPeriod.textContent = periodText;

    if (orderDurationSelect) orderDurationSelect.value = dur;
    updateOrderSummary();
    saveDraftOrder();
  }

  durationBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      updatePricingCards(btn.dataset.duration);
    });
  });

  // ===== MOBILE MENU DRAWER =====
  function setMobileMenuOpen(open) {
    if (!mobileMenuToggle || !mobileNavDrawer) return;
    mobileMenuToggle.classList.toggle('is-open', open);
    mobileMenuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    mobileMenuToggle.setAttribute('aria-label', open ? 'Zamknij menu nawigacji' : 'Otwórz menu nawigacji');
    mobileNavDrawer.classList.toggle('is-open', open);
    mobileNavDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (mobileNavBackdrop) {
      mobileNavBackdrop.classList.toggle('is-open', open);
      mobileNavBackdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
  }

  if (mobileNavBackdrop) {
    mobileNavBackdrop.addEventListener('click', () => setMobileMenuOpen(false));
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = mobileNavDrawer && mobileNavDrawer.classList.contains('is-open');
      setMobileMenuOpen(!isOpen);
    });
  }

  document.addEventListener('click', (e) => {
    if (!mobileNavDrawer || !mobileNavDrawer.classList.contains('is-open')) return;
    if (!mobileNavDrawer.contains(e.target) && mobileMenuToggle && !mobileMenuToggle.contains(e.target)) {
      setMobileMenuOpen(false);
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) setMobileMenuOpen(false);
  });

  // ===== ORDER MODAL =====
  window.openOrderModal = function(edition) {
    setMobileMenuOpen(false);
    clearOrderError();
    sessionStorage.removeItem('vectormc_modal_closed_by_user');
    selectedEdition = edition === 'node' ? 'node' : 'rust';
    if (selectedEdition === 'node') {
      if (radioEditionNode) radioEditionNode.checked = true;
    } else {
      if (radioEditionRust) radioEditionRust.checked = true;
    }

    if (orderDurationSelect) orderDurationSelect.value = selectedDuration;
    updateOrderSummary();
    saveDraftOrder();

    if (orderModalOverlay) {
      orderModalOverlay.style.display = 'flex';
      document.body.style.overflow = 'hidden';
      setTimeout(() => {
        if (orderClientNick && !orderClientNick.value) orderClientNick.focus();
      }, 100);
    }

    try {
      if (window.location.hash !== '#zamow') {
        window.history.replaceState({}, document.title, window.location.pathname + '#zamow');
      }
    } catch (e) {}
  };

  window.closeOrderModal = function() {
    sessionStorage.setItem('vectormc_modal_closed_by_user', '1');
    if (orderModalOverlay) {
      orderModalOverlay.style.display = 'none';
      if (!legalModalOverlay || legalModalOverlay.style.display === 'none') {
        document.body.style.overflow = '';
      }
    }

    try {
      if (window.location.hash === '#zamow') {
        window.history.replaceState({}, document.title, window.location.pathname + '#editions');
      }
    } catch (e) {}
  };

  if (orderModalOverlay) {
    orderModalOverlay.addEventListener('click', (e) => {
      if (e.target === orderModalOverlay) closeOrderModal();
    });
  }

  if (radioEditionNode) {
    radioEditionNode.addEventListener('change', () => {
      selectedEdition = 'node';
      updateOrderSummary();
      saveDraftOrder();
    });
  }

  if (radioEditionRust) {
    radioEditionRust.addEventListener('change', () => {
      selectedEdition = 'rust';
      updateOrderSummary();
      saveDraftOrder();
    });
  }

  if (orderDurationSelect) {
    orderDurationSelect.addEventListener('change', () => {
      updatePricingCards(orderDurationSelect.value);
    });
  }

  [orderClientNick, orderClientEmail, orderHwid].forEach(el => {
    if (!el) return;
    el.addEventListener('input', () => {
      clearOrderError();
      saveDraftOrder();
    });
  });

  if (btnPayStripe) {
    btnPayStripe.addEventListener('click', async () => {
      clearOrderError();
      const hwid = orderHwid ? orderHwid.value.trim() : '';
      const nick = orderClientNick ? orderClientNick.value.trim() : '';
      const email = orderClientEmail ? orderClientEmail.value.trim() : '';

      if (!nick) {
        showOrderError('Podaj swój Nick lub nazwę na Discordzie, aby przypisać ją do licencji.');
        if (orderClientNick) orderClientNick.focus();
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email || !emailRegex.test(email)) {
        showOrderError('Podaj poprawny adres e-mail – wyślemy na niego potwierdzenie i paragon Stripe.');
        if (orderClientEmail) orderClientEmail.focus();
        return;
      }

      if (!hwid || hwid.length < 6) {
        showOrderError('Wklej poprawny kod HWID komputera (użyj przycisku komendy PowerShell powyżej).');
        if (orderHwid) orderHwid.focus();
        return;
      }

      if (orderLegalConsent && !orderLegalConsent.checked) {
        showOrderError('Zaznacz wymaganą zgodę na Regulamin oraz natychmiastową aktywację licencji (art. 38 pkt 13).');
        orderLegalConsent.focus();
        return;
      }

      btnPayStripe.disabled = true;
      if (stripeLoadingMsg) stripeLoadingMsg.style.display = 'block';

      try {
        const payload = {
          edition: selectedEdition,
          duration: selectedDuration,
          clientNick: nick,
          clientEmail: email,
          hwid: hwid
        };

        const res = await fetch('/api/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (data.success && data.checkoutUrl) {
          try {
            sessionStorage.setItem('vectormc_draft_order', JSON.stringify(payload));
          } catch (e) {}
          window.location.href = data.checkoutUrl;
        } else {
          showOrderError('Błąd płatności: ' + (data.error || 'Nie udało się połączyć z bramką Stripe.'));
          btnPayStripe.disabled = false;
          if (stripeLoadingMsg) stripeLoadingMsg.style.display = 'none';
        }
      } catch (err) {
        console.error('Błąd Stripe:', err);
        showOrderError('Nie udało się połączyć z serwerem płatności. Spróbuj ponownie lub skontaktuj się na Discordzie (#ticket-bot).');
        btnPayStripe.disabled = false;
        if (stripeLoadingMsg) stripeLoadingMsg.style.display = 'none';
      }
    });
  }

  if (btnPasteOrderHwid) {
    btnPasteOrderHwid.addEventListener('click', async () => {
      try {
        const text = await navigator.clipboard.readText();
        if (text && orderHwid) {
          orderHwid.value = text.trim();
          clearOrderError();
          saveDraftOrder();
        }
      } catch (err) {
        showOrderError('Przeglądarka zablokowała automatyczne wklejanie – użyj skrótu Ctrl+V w polu HWID.');
        if (orderHwid) orderHwid.focus();
      }
    });
  }

  const btnCopyHwidCmd = document.getElementById('btn-copy-hwid-cmd');
  const hwidCmdTooltip = document.getElementById('hwid-cmd-tooltip');
  if (btnCopyHwidCmd) {
    btnCopyHwidCmd.addEventListener('click', () => {
      const psCmd = '(Get-CimInstance Win32_ComputerSystemProduct).UUID | Set-Clipboard';
      navigator.clipboard.writeText(psCmd).then(() => {
        if (hwidCmdTooltip) {
          hwidCmdTooltip.textContent = 'Skopiowano komendę! Otwórz Windows PowerShell (Win+X), wklej (Ctrl+V) i kliknij Enter – Twój kod HWID natychmiast trafi do schowka.';
          hwidCmdTooltip.style.color = '#4ade80';
        }
      }).catch(() => {
        if (hwidCmdTooltip) {
          hwidCmdTooltip.textContent = 'Skopiuj ręcznie w PowerShell: ' + psCmd;
          hwidCmdTooltip.style.color = '#fbbf24';
        }
      });
    });
  }

  function saveDraftOrder() {
    try {
      const payload = {
        edition: selectedEdition,
        duration: selectedDuration,
        clientNick: (orderClientNick && orderClientNick.value) ? orderClientNick.value.trim() : '',
        clientEmail: (orderClientEmail && orderClientEmail.value) ? orderClientEmail.value.trim() : '',
        hwid: (orderHwid && orderHwid.value) ? orderHwid.value.trim() : ''
      };
      localStorage.setItem('vectormc_draft_order', JSON.stringify(payload));
      sessionStorage.setItem('vectormc_draft_order', JSON.stringify(payload));
    } catch (e) {}
  }

  // ===== LEGAL MODAL =====
  function getLegalDocs() {
    const c = getContactConfig();
    return {
      terms: {
        title: 'Regulamin Sklepu VectorMc',
        html: `
          <h4>1. Postanowienia ogólne</h4>
          <p>Sklep internetowy VectorMc prowadzony jest przez <strong>${c.sellerInfo}</strong>. Kontakt ze sprzedawcą możliwy jest pod adresem e-mail <strong>${c.email}</strong> oraz na oficjalnym serwerze Discord (kanał <strong>#${c.ticketChannel}</strong>).</p>
          <h4>2. Przedmiot sprzedaży</h4>
          <p>Przedmiotem sprzedaży są czasowe licencje cyfrowe (treści cyfrowe niedostarczane na nośniku materialnym) na oprogramowanie VectorMc Standard (Node.js) oraz VectorMc PRO (Rust), przypisywane do unikalnego identyfikatora sprzętowego (HWID) wskazanego przez Klienta.</p>
          <h4>3. Składanie zamówienia i płatności</h4>
          <ul>
            <li>Wszystkie ceny podane w sklepie są cenami brutto w złotych polskich (PLN).</li>
            <li>Płatności obsługiwane są bezpiecznie przez operatora <strong>Stripe</strong> (BLIK, karty płatnicze, Apple Pay).</li>
            <li>Po zaksięgowaniu płatności licencja aktywowana jest automatycznie w bazie serwera, a Klient otrzymuje natychmiastowy dostęp do pobrania instalatora.</li>
          </ul>
          <h4>4. Zasady korzystania z licencji HWID</h4>
          <p>Licencja przypisana jest do jednego komputera (HWID). W przypadku wymiany podzespołów lub zmiany komputera Klient może bezpłatnie poprosić o przepisanie aktywnej licencji na nowy HWID przez e-mail lub kanał #${c.ticketChannel}.</p>
        `
      },
      privacy: {
        title: 'Polityka Prywatności (RODO)',
        html: `
          <h4>1. Administrator danych</h4>
          <p>Administratorem danych osobowych przekazywanych podczas zamówienia jest <strong>${c.sellerInfo}</strong> (kontakt: <strong>${c.email}</strong>).</p>
          <h4>2. Zakres i cel przetwarzania danych</h4>
          <ul>
            <li><strong>Adres e-mail</strong> – wysyłka potwierdzenia płatności, paragonu Stripe oraz obsługa reklamacji i wsparcia technicznego.</li>
            <li><strong>Nick / Discord</strong> – identyfikacja zamówienia oraz obsługa zgłoszeń wsparcia.</li>
            <li><strong>Kod HWID</strong> – techniczne przypisanie i weryfikacja ważności zakupionej licencji oprogramowania.</li>
          </ul>
          <h4>3. Bezpieczeństwo płatności</h4>
          <p>Dane kart płatniczych oraz kody BLIK przetwarzane są wyłącznie przez certyfikowanego operatora płatności <strong>Stripe Payments Europe, Ltd.</strong> Sklep VectorMc nie gromadzi ani nie przechowuje danych kart płatniczych.</p>
          <h4>4. Prawa użytkownika</h4>
          <p>Każdy Klient ma prawo do dostępu do swoich danych, ich sprostowania, ograniczenia przetwarzania oraz żądania ich usunięcia poprzez kontakt pod adresem <strong>${c.email}</strong>.</p>
        `
      },
      refunds: {
        title: 'Zasady Zwrotów i Reklamacji',
        html: `
          <h4>1. Treści cyfrowe a prawo odstąpienia od umowy</h4>
          <p>Zakupione licencje VectorMc są treściami cyfrowymi dostarczanymi i aktywowanymi natychmiast po dokonaniu płatności. Zgodnie z art. 38 pkt 13 ustawy o prawach konsumenta, po rozpoczęciu świadczenia (aktywacji licencji HWID za zgodą Klienta przed upływem 14 dni) prawo do standardowego odstąpienia od umowy bez podania przyczyny nie przysługuje.</p>
          <h4>2. Reklamacje techniczne</h4>
          <ul>
            <li>Jeżeli aktywowana licencja nie działa, nie została przypisana do podanego HWID lub wystąpił błąd techniczny po naszej stronie, Klient ma pełne prawo do zgłoszenia reklamacji.</li>
            <li>Zgłoszenia przyjmujemy mailowo pod adresem <strong>${c.email}</strong> lub na Discordzie na kanale <strong>#${c.ticketChannel}</strong> (podaj e-mail z zamówienia, numer sesji Stripe lub kod HWID).</li>
            <li>Reklamacje rozpatrujemy niezwłocznie, najpóźniej w terminie <strong>14 dni kalendarzowych</strong>. W przypadku niemożności usunięcia usterki technicznej zwracamy środki na metodę płatności użytej w Stripe.</li>
          </ul>
          <h4>3. Zmiana sprzętu (reset HWID)</h4>
          <p>Zmiana komputera lub reinstalacja systemu nie wymaga zakupu nowej licencji – skontaktuj się z nami, a przeniesiemy pozostały czas ważności na nowy kod HWID.</p>
        `
      }
    };
  }

  function openLegalModal(tabKey) {
    const key = tabKey && ['terms', 'privacy', 'refunds'].includes(tabKey) ? tabKey : 'terms';
    const docs = getLegalDocs();
    const doc = docs[key];

    if (legalModalTitle) legalModalTitle.textContent = doc.title;
    if (legalModalBody) legalModalBody.innerHTML = doc.html;

    legalTabBtns.forEach(btn => {
      const active = btn.getAttribute('data-legal-tab') === key;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (legalModalOverlay) {
      legalModalOverlay.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLegalModal() {
    if (legalModalOverlay) {
      legalModalOverlay.style.display = 'none';
      if (!orderModalOverlay || orderModalOverlay.style.display === 'none') {
        document.body.style.overflow = '';
      }
    }
  }

  if (orderLegalConsent) {
    orderLegalConsent.addEventListener('change', clearOrderError);
  }

  document.querySelectorAll('[data-legal]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openLegalModal(trigger.getAttribute('data-legal'));
    });
  });

  legalTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      openLegalModal(btn.getAttribute('data-legal-tab'));
    });
  });

  if (btnCloseLegal) {
    btnCloseLegal.addEventListener('click', closeLegalModal);
  }

  if (legalModalOverlay) {
    legalModalOverlay.addEventListener('click', (e) => {
      if (e.target === legalModalOverlay) closeLegalModal();
    });
  }

  // ===== SCREENSHOT GALLERY & LIGHTBOX =====
  const galleryShots = [
    {
      src: 'screenshots/screen-panel.png',
      alt: 'VectorMc PRO – Panel Główny, Konsola Serwera na Żywo i Baritone',
      caption: 'Panel Główny – Konsola Serwera na Żywo, Baritone (diamenty/rudy), Anti-AFK i Auto-Spam'
    },
    {
      src: 'screenshots/screen-group.png',
      alt: 'VectorMc PRO – Chat Grupowy i Panel Funkcji Grupowych Multi-Bot',
      caption: 'Chat Grupowy – Zbiorczy czat Multi-Bot oraz grupowe sterowanie Baritone, Anti-AFK i KillAurą'
    },
    {
      src: 'screenshots/screen-connect.png',
      alt: 'VectorMc PRO – Formularz połączenia bota z Auto-Join, Trybem Ghost i Proxy',
      caption: 'Konfiguracja Bota – wybór wersji (1.20.4 zalecana), inteligentny Auto-Join, Tryb Ghost 24/7 i Proxy'
    },
    {
      src: 'screenshots/screen-webhook.png',
      alt: 'VectorMc PRO – Powiadomienia Discord Webhook o statusie i saldzie konta',
      caption: 'Discord Webhook – powiadomienia o dołączeniu, kickach oraz cykliczne sprawdzanie stanu konta ($)'
    }
  ];

  let activeShotIndex = 0;
  const galleryMainImg = document.getElementById('gallery-main-img');
  const galleryMainCaption = document.getElementById('gallery-main-caption');
  const galleryTabs = document.querySelectorAll('.gallery-tab');
  const galleryThumbs = document.querySelectorAll('.gallery-thumb');
  const galleryZoomBtn = document.getElementById('gallery-zoom-btn');
  const galleryMainTrigger = document.getElementById('gallery-main-trigger');
  const lightboxOverlay = document.getElementById('lightbox-overlay');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const btnCloseLightbox = document.getElementById('btn-close-lightbox');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  function setActiveShot(index) {
    activeShotIndex = (index + galleryShots.length) % galleryShots.length;
    const shot = galleryShots[activeShotIndex];
    if (galleryMainImg) {
      galleryMainImg.src = shot.src;
      galleryMainImg.alt = shot.alt;
    }
    if (galleryMainCaption) galleryMainCaption.textContent = shot.caption;
    if (lightboxImg && lightboxOverlay && lightboxOverlay.style.display !== 'none') {
      lightboxImg.src = shot.src;
      lightboxImg.alt = shot.alt;
    }
    if (lightboxCaption && lightboxOverlay && lightboxOverlay.style.display !== 'none') {
      lightboxCaption.textContent = shot.caption;
    }
    galleryTabs.forEach(tab => {
      const match = Number(tab.getAttribute('data-shot')) === activeShotIndex;
      tab.classList.toggle('active', match);
      tab.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    galleryThumbs.forEach(thumb => {
      const match = Number(thumb.getAttribute('data-shot')) === activeShotIndex;
      thumb.classList.toggle('active', match);
    });
  }

  function openLightbox() {
    const shot = galleryShots[activeShotIndex];
    if (lightboxImg) {
      lightboxImg.src = shot.src;
      lightboxImg.alt = shot.alt;
    }
    if (lightboxCaption) lightboxCaption.textContent = shot.caption;
    if (lightboxOverlay) {
      lightboxOverlay.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    if (lightboxOverlay) {
      lightboxOverlay.style.display = 'none';
      if ((!orderModalOverlay || orderModalOverlay.style.display === 'none') &&
          (!legalModalOverlay || legalModalOverlay.style.display === 'none')) {
        document.body.style.overflow = '';
      }
    }
  }

  galleryTabs.forEach(tab => {
    tab.addEventListener('click', () => setActiveShot(Number(tab.getAttribute('data-shot'))));
  });
  galleryThumbs.forEach(thumb => {
    thumb.addEventListener('click', () => setActiveShot(Number(thumb.getAttribute('data-shot'))));
  });
  if (galleryZoomBtn) galleryZoomBtn.addEventListener('click', openLightbox);
  if (galleryMainTrigger) {
    galleryMainTrigger.addEventListener('click', openLightbox);
    galleryMainTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox();
      }
    });
  }
  if (btnCloseLightbox) btnCloseLightbox.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => setActiveShot(activeShotIndex - 1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => setActiveShot(activeShotIndex + 1));
  if (lightboxOverlay) {
    lightboxOverlay.addEventListener('click', (e) => {
      if (e.target === lightboxOverlay) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (lightboxOverlay && lightboxOverlay.style.display !== 'none') {
      if (e.key === 'Escape') { closeLightbox(); return; }
      if (e.key === 'ArrowLeft') { setActiveShot(activeShotIndex - 1); return; }
      if (e.key === 'ArrowRight') { setActiveShot(activeShotIndex + 1); return; }
    }
    if (e.key !== 'Escape') return;
    if (legalModalOverlay && legalModalOverlay.style.display !== 'none') {
      closeLegalModal();
      return;
    }
    if (mobileNavDrawer && mobileNavDrawer.classList.contains('is-open')) {
      setMobileMenuOpen(false);
      return;
    }
    if (orderModalOverlay && orderModalOverlay.style.display !== 'none') {
      closeOrderModal();
    }
  });

  // ===== FAQ ACCORDION (+ morphs cleanly to -) =====
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.faq-item');
      if (!parent) return;
      const willOpen = !parent.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach(item => {
        if (item !== parent) {
          item.classList.remove('open');
          const qBtn = item.querySelector('.faq-question');
          if (qBtn) qBtn.setAttribute('aria-expanded', 'false');
        }
      });

      parent.classList.toggle('open', willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });
  });

  // ===== RESTORE DRAFT ORDER =====
  function restoreDraftOrder() {
    const urlParams = new URLSearchParams(window.location.search);
    const isCanceled = urlParams.get('canceled') === '1' || window.location.hash === '#zamow';
    const closedByUser = sessionStorage.getItem('vectormc_modal_closed_by_user') === '1';

    let draft = null;
    try {
      const raw = localStorage.getItem('vectormc_draft_order') || sessionStorage.getItem('vectormc_draft_order');
      if (raw) draft = JSON.parse(raw);
    } catch (e) {}

    const nick = urlParams.get('nick') || (draft && draft.clientNick);
    const email = urlParams.get('email') || (draft && draft.clientEmail);
    const hwid = urlParams.get('hwid') || (draft && draft.hwid);
    const edition = urlParams.get('edition') || (draft && draft.edition) || 'rust';
    const duration = urlParams.get('duration') || (draft && draft.duration) || '30d';

    if (nick && orderClientNick) orderClientNick.value = nick;
    if (email && orderClientEmail) orderClientEmail.value = email;
    if (hwid && orderHwid) orderHwid.value = hwid;
    if (duration) {
      selectedDuration = duration;
      if (orderDurationSelect) orderDurationSelect.value = duration;
      updatePricingCards(duration);
    }

    if (btnPayStripe) btnPayStripe.disabled = false;
    if (stripeLoadingMsg) stripeLoadingMsg.style.display = 'none';

    if (isCanceled || (draft && (draft.hwid || draft.clientNick) && !closedByUser)) {
      openOrderModal(edition);

      if (urlParams.get('canceled')) {
        const cleanUrl = window.location.pathname + '#zamow';
        window.history.replaceState({}, document.title, cleanUrl);
      }
    }
  }

  // ===== MULTI-PAGE TAB NAVIGATION =====
  const pageSections = Array.from(document.querySelectorAll('[data-page]'));
  const navItems = Array.from(document.querySelectorAll('.nav-links a[data-nav], .mobile-nav-links a[data-nav]'));

  function resolvePageFromHash(rawHash) {
    const clean = (rawHash || '').replace(/^#/, '').trim().toLowerCase();
    if (!clean || clean === 'start') return 'start';
    if (clean === 'editions' || clean === 'zamow' || clean === 'sklep' || clean === 'ceny') return 'editions';
    if (clean === 'comparison' || clean === 'porownanie') return 'comparison';
    if (clean === 'news' || clean === 'nowosci') return 'news';
    if (clean === 'how-it-works' || clean === 'jak-kupic') return 'how-it-works';
    if (clean === 'faq') return 'faq';
    return 'start';
  }

  function showShopPage(pageId, scrollTop = true) {
    if (!pageSections.length) return;
    pageSections.forEach(sec => {
      const match = sec.getAttribute('data-page') === pageId;
      sec.classList.toggle('page-hidden', !match);
      sec.classList.toggle('page-active', match);
    });
    navItems.forEach(a => {
      a.classList.toggle('active', a.getAttribute('data-nav') === pageId);
    });
    setMobileMenuOpen(false);
    if (scrollTop) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      const targetPage = resolvePageFromHash(href);
      e.preventDefault();
      if (window.location.hash !== '#' + targetPage) {
        window.history.pushState(null, '', '#' + targetPage);
      }
      showShopPage(targetPage, true);
    });
  });

  hydrateContactInfo();
  updatePricingCards('30d');
  showShopPage(resolvePageFromHash(window.location.hash), false);

  window.addEventListener('pageshow', restoreDraftOrder);
  window.addEventListener('hashchange', () => {
    showShopPage(resolvePageFromHash(window.location.hash), true);
    if (window.location.hash === '#zamow') restoreDraftOrder();
  });
  window.addEventListener('popstate', () => {
    showShopPage(resolvePageFromHash(window.location.hash), true);
    restoreDraftOrder();
  });
  restoreDraftOrder();
});
