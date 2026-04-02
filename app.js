document.addEventListener('DOMContentLoaded', () => {
  // ELEMENTS
  const navTabs = document.querySelectorAll('.nav-tab');
  const viewSections = document.querySelectorAll('.view-section');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const shopGrid = document.getElementById('shop-grid');
  
  const form = document.getElementById('analysis-form');
  const loadingOverlay = document.getElementById('loading-overlay');
  const aiResultsSection = document.getElementById('results-section');
  const aiMasonryGrid = aiResultsSection.querySelector('.masonry-grid');
  const aiResultsCount = document.getElementById('results-count');

  // ==========================================
  // PWA SERVICE WORKER REGISTRATION
  // ==========================================
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
      .then(reg => console.log('Service Worker registered', reg))
      .catch(err => console.error('Service Worker registration failed', err));
  }

  // ==========================================
  // TAB NAVIGATION LOGIC
  // ==========================================
  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Deactivate all tabs and views
      navTabs.forEach(t => t.classList.remove('active'));
      viewSections.forEach(v => v.classList.remove('active'));

      // Activate clicked tab and target view
      tab.classList.add('active');
      const targetId = tab.getAttribute('data-target');
      document.getElementById(targetId).classList.add('active');
    });
  });


  // ==========================================
  // SHOP VIEW LOGIC
  // ==========================================
  function renderShopCards(items) {
    shopGrid.innerHTML = '';
    
    // Sort randomly or keep order. We keep order here for simplicity
    items.forEach(item => {
      const card = createProductCard(item);
      shopGrid.appendChild(card);
    });
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update Active State
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const targetCategory = btn.getAttribute('data-category');
      
      // Filter logic
      if (targetCategory === 'All') {
        renderShopCards(window.recommendations);
      } else {
        const filtered = window.recommendations.filter(item => item.category.toLowerCase() === targetCategory.toLowerCase());
        renderShopCards(filtered);
      }
    });
  });

  // Initial render of Shop View (All Items)
  renderShopCards(window.recommendations);


  // ==========================================
  // AI VIBE_FIT LOGIC
  // ==========================================
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const concept = document.getElementById('concept').value;
    const customReq = document.getElementById('custom-req').value; // Read new textarea
    startAnalysis(concept, customReq);
  });

  function startAnalysis(concept, customReq) {
    loadingOverlay.classList.add('active');
    
    // Make loading text feel dynamic based on customReq if present
    const isCustomText = customReq.trim().length > 0;
    
    const loadingText = document.querySelector('.loading-text');
    let textToggle = false;
    const glitchInterval = setInterval(() => {
      textToggle = !textToggle;
      loadingText.textContent = textToggle ? 
        (isCustomText ? 'PARSING YOUR MOOD...' : 'EXTRACTING VIBE...') : 
        'ANALYZING DNA...';
    }, 500);

    setTimeout(() => {
      clearInterval(glitchInterval);
      loadingOverlay.classList.remove('active');
      renderAIResults(concept);
    }, 3000);
  }

  function renderAIResults(concept) {
    aiResultsSection.classList.add('active');
    aiResultsSection.scrollIntoView({ behavior: 'smooth' });

    let filtered = window.recommendations;
    if (concept !== 'all') {
      filtered = window.recommendations.filter(item => item.tags.includes(concept));
    }

    if (filtered.length === 0) {
      filtered = window.recommendations.slice(0, 3);
    }

    aiResultsCount.textContent = filtered.length;
    aiMasonryGrid.innerHTML = '';

    filtered.forEach(item => {
      const card = createProductCard(item);
      aiMasonryGrid.appendChild(card);
    });
  }

  // ==========================================
  // CARD GENERATOR UTILITY
  // ==========================================
  function createProductCard(item) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const partnerUrl = `${item.affiliate_url}?partnerId=${window.PARTNER_ID}`;
    
    card.innerHTML = `
      <img src="${item.image_url}" alt="${item.name}" class="product-image" loading="lazy">
      <div class="product-info">
        <div class="product-brand">${item.brand}</div>
        <div class="product-name">${item.name}</div>
        <button class="btn-buy" data-url="${partnerUrl}">BUY NOW</button>
      </div>
    `;

    card.addEventListener('click', (e) => {
      if(!e.target.classList.contains('btn-buy')) {
        window.open(partnerUrl, '_blank');
      }
    });

    const btn = card.querySelector('.btn-buy');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      window.open(partnerUrl, '_blank');
    });

    return card;
  }

  // Create Marquee Text duplicates for seamless loop
  const marqueeTracks = document.querySelectorAll('.marquee-track');
  marqueeTracks.forEach(track => {
    const content = track.innerHTML;
    track.innerHTML = content + content;
  });
});
