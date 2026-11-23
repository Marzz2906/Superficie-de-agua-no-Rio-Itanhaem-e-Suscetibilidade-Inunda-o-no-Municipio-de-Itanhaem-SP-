/**
 * PROJETO TCC: SITE EDUCACIONAL DO RIO ITANHAÉM
 * Script Principal de Interatividade, Hidrografia, Mapa e Galeria
 */

document.addEventListener('DOMContentLoaded', () => {
  /* ==========================================================================
     1. MENU PRO CELULAR E CABEÇALHO FIXO
     ========================================================================== */
  const siteHeader = document.querySelector('.site-header');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link, .btn-projecoes-nav');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  });

  if (mobileMenuBtn && mainNav) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('open');
      mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mainNav.classList.remove('open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ==========================================================================
     2. ESQUEMA INTERATIVO DOS AFLUENTES E FILTRO POR MARGEM
     ========================================================================== */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const tribCards = document.querySelectorAll('.trib-card');
  const svgTributaries = document.querySelectorAll('.svg-tributary');

  // Filtrar cartões por margem (Todos, Esquerdo, Direito)
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const sideFilter = btn.getAttribute('data-filter');

      tribCards.forEach((card) => {
        const cardSide = card.getAttribute('data-side');
        if (sideFilter === 'all' || cardSide === sideFilter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Sincronizar clique entre o Esquema SVG e os Cartões dos Afluentes
  function highlightTributary(tribId) {
    svgTributaries.forEach((svgEl) => {
      svgEl.classList.toggle('active', svgEl.getAttribute('data-trib') === tribId);
    });

    tribCards.forEach((card) => {
      const isMatch = card.getAttribute('data-trib') === tribId;
      card.classList.toggle('active', isMatch);
    });
  }

  svgTributaries.forEach((svgEl) => {
    svgEl.addEventListener('click', () => {
      const tribId = svgEl.getAttribute('data-trib');
      highlightTributary(tribId);

      const targetCard = document.querySelector(`.trib-card[data-trib="${tribId}"]`);
      if (targetCard) {
        targetCard.style.display = 'block';
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });

  tribCards.forEach((card) => {
    card.addEventListener('click', () => {
      const tribId = card.getAttribute('data-trib');
      highlightTributary(tribId);
    });
  });

  /* ==========================================================================
     3. ABAS DA SEÇÃO DE PROJEÇÕES E MAPA INTERATIVO
     ========================================================================== */
  const projTabs = document.querySelectorAll('.proj-tab');
  const projContents = document.querySelectorAll('.proj-tab-content');
  let leafletMapInitialized = false;
  let itanhaemMap = null;

  projTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      projTabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      projContents.forEach((c) => c.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      const targetId = tab.getAttribute('data-tab');
      const targetContent = document.getElementById(targetId);
      if (targetContent) {
        targetContent.classList.add('active');
      }

      if (targetId === 'tab-gee-embed') {
        initItanhaemLeafletMap();
        setTimeout(() => {
          if (itanhaemMap) itanhaemMap.invalidateSize();
        }, 150);
      }
    });
  });

  /* ==========================================================================
     4. ZOOM E TELA CHEIA NO MAPA DE SUSCETIBILIDADE (IMG_4839.png)
     ========================================================================== */
  const susceptibilityImg = document.getElementById('susceptibilityMapImg');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const fullscreenMapBtn = document.getElementById('fullscreenMapBtn');
  let currentZoom = 1;

  function applyMapZoom() {
    if (!susceptibilityImg) return;
    susceptibilityImg.style.transform = `scale(${currentZoom})`;
    if (zoomResetBtn) {
      zoomResetBtn.textContent = `${Math.round(currentZoom * 100)}%`;
    }
  }

  if (zoomInBtn) {
    zoomInBtn.addEventListener('click', () => {
      currentZoom = Math.min(2.6, +(currentZoom + 0.25).toFixed(2));
      applyMapZoom();
    });
  }

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener('click', () => {
      currentZoom = Math.max(1, +(currentZoom - 0.25).toFixed(2));
      applyMapZoom();
    });
  }

  if (zoomResetBtn) {
    zoomResetBtn.addEventListener('click', () => {
      currentZoom = 1;
      applyMapZoom();
    });
  }

  if (fullscreenMapBtn && susceptibilityImg) {
    fullscreenMapBtn.addEventListener('click', () => {
      openLightbox(susceptibilityImg.src, susceptibilityImg.alt);
    });
    susceptibilityImg.addEventListener('click', () => {
      openLightbox(susceptibilityImg.src, susceptibilityImg.alt);
    });
  }

  /* ==========================================================================
     5. MAPA INTERATIVO EMBUTIDO (GOOGLE EARTH ENGINE)
     ========================================================================== */
  const modeSatelliteBtn = document.getElementById('modeSatelliteBtn');
  const modeGeeIframeBtn = document.getElementById('modeGeeIframeBtn');
  const satelliteStage = document.getElementById('satelliteStage');
  const geeIframeStage = document.getElementById('geeIframeStage');
  const geeCustomUrl = document.getElementById('geeCustomUrl');
  const reloadGeeIframeBtn = document.getElementById('reloadGeeIframeBtn');
  const geeEmbeddedFrame = document.getElementById('geeEmbeddedFrame');

  if (modeSatelliteBtn && modeGeeIframeBtn) {
    modeSatelliteBtn.addEventListener('click', () => {
      modeSatelliteBtn.classList.add('active');
      modeGeeIframeBtn.classList.remove('active');
      satelliteStage.classList.remove('hidden');
      geeIframeStage.classList.add('hidden');
      initItanhaemLeafletMap();
      if (itanhaemMap) {
        setTimeout(() => itanhaemMap.invalidateSize(), 150);
      }
    });

    modeGeeIframeBtn.addEventListener('click', () => {
      modeGeeIframeBtn.classList.add('active');
      modeSatelliteBtn.classList.remove('active');
      geeIframeStage.classList.remove('hidden');
      satelliteStage.classList.add('hidden');
    });
  }

  if (reloadGeeIframeBtn && geeCustomUrl && geeEmbeddedFrame) {
    reloadGeeIframeBtn.addEventListener('click', () => {
      const targetUrl =
        geeCustomUrl.value.trim() ||
        'https://onyx-ivy-493000-f8.projects.earthengine.app/view/registro-histrico-de-expanso-do-rio-itanham';
      geeEmbeddedFrame.src = targetUrl;
    });
  }

  function initItanhaemLeafletMap() {
    if (leafletMapInitialized || typeof L === 'undefined') return;
    const mapContainer = document.getElementById('itanhaemLeafletMap');
    if (!mapContainer) return;

    leafletMapInitialized = true;

    // Coordenadas centrais do curso principal do Rio Itanhaém
    itanhaemMap = L.map('itanhaemLeafletMap').setView([-24.162, -46.801], 13);

    // Camada de Satélite (Esri World Imagery) + Camada de Rótulos
    const satelliteLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        attribution: 'Imagens de Satélite &copy; Esri &bull; Integração Google Earth Engine TCC'
      }
    );

    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    });

    satelliteLayer.addTo(itanhaemMap);

    L.control.layers(
      {
        'Satélite (Visão Fluvial)': satelliteLayer,
        'Mapa Urbano e Ruas (OSM)': osmLayer
      },
      null,
      { position: 'topright' }
    ).addTo(itanhaemMap);

    // Marcos Hidrográficos do Rio Itanhaém e seus Afluentes
    const pointsOfInterest = [
      {
        coords: [-24.1425, -46.8175],
        title: 'Encontro das Águas (Origem do Rio Itanhaém)',
        desc: 'Confluência do <strong>Rio Preto</strong> (lado direito) com o <strong>Rio Branco</strong> (lado esquerdo). Daqui até a foz são aproximadamente 7 km.',
        color: '#f59e0b'
      },
      {
        coords: [-24.155, -46.775],
        title: '1. Rio Guapurá (Margem Esquerda)',
        desc: 'Afluente da margem esquerda que drena a região do bairro Guapurá e áreas de restinga.',
        color: '#0284c7'
      },
      {
        coords: [-24.153, -46.814],
        title: '2. Ribeirão Cabuçú (Margem Direita)',
        desc: 'Afluente da margem direita do Rio Itanhaém.',
        color: '#0d9488'
      },
      {
        coords: [-24.1605, -46.795],
        title: '3. Rio Negro Morto (Margem Esquerda)',
        desc: 'Braço fluvial da margem esquerda com águas escuras ricas em matéria orgânica.',
        color: '#0284c7'
      },
      {
        coords: [-24.167, -46.809],
        title: '4. Rio Volta Deixada (Margem Direita)',
        desc: 'Afluente meandrante localizado na margem direita.',
        color: '#0d9488'
      },
      {
        coords: [-24.1735, -46.7885],
        title: '5. Rio Campininha (Margem Esquerda • Próximo à Etec)',
        desc: 'Passa próximo à <strong>Etec de Itanhaém</strong> e bairros urbanizados antes de desaguar pela margem esquerda no Rio Itanhaém.',
        color: '#e11d48'
      },
      {
        coords: [-24.179, -46.791],
        title: '6. Rio do Poço (Margem Esquerda)',
        desc: 'Afluente da margem esquerda próximo ao bairro do Poço e zona estuarina central.',
        color: '#0284c7'
      },
      {
        coords: [-24.1845, -46.788],
        title: 'Foz do Rio Itanhaém (Boca da Barra - ~7 km)',
        desc: 'Desembocadura no Oceano Atlântico na cidade de Itanhaém.',
        color: '#10b981'
      }
    ];

    pointsOfInterest.forEach((pt) => {
      const marker = L.circleMarker(pt.coords, {
        radius: 9,
        fillColor: pt.color,
        color: '#ffffff',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 0.95
      }).addTo(itanhaemMap);

      marker.bindPopup(`<strong>${pt.title}</strong><br/><span>${pt.desc}</span>`);
    });

    // Traçado ilustrativo aproximado da calha principal (~7 km)
    const mainChannelCoords = [
      [-24.1425, -46.8175],
      [-24.151, -46.811],
      [-24.161, -46.804],
      [-24.172, -46.798],
      [-24.180, -46.792],
      [-24.1845, -46.788]
    ];

    L.polyline(mainChannelCoords, {
      color: '#38bdf8',
      weight: 4,
      dashArray: '8, 6'
    })
      .addTo(itanhaemMap)
      .bindPopup('<strong>Curso Principal do Rio Itanhaém</strong><br/>Extensão aproximada de 7 km do Encontro das Águas até a foz.');

    // Botões de salto rápido no mapa
    const jumpBtns = document.querySelectorAll('.map-jump-btn');
    jumpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const lat = parseFloat(btn.getAttribute('data-lat'));
        const lng = parseFloat(btn.getAttribute('data-lng'));
        const zoom = parseInt(btn.getAttribute('data-zoom'), 10) || 14;
        itanhaemMap.flyTo([lat, lng], zoom, { duration: 1.2 });
      });
    });
  }

  /* ==========================================================================
     6. FILTROS DA GALERIA DE IMAGENS
     ========================================================================== */
  const galFilterBtns = document.querySelectorAll('.gal-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  galFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      galFilterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.getAttribute('data-gal');
      galleryItems.forEach((item) => {
        const itemCats = item.getAttribute('data-category') || '';
        if (category === 'todos' || itemCats.includes(category)) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  /* ==========================================================================
     7. LIGHTBOX MODAL PARA TODAS AS FOTOS
     ========================================================================== */
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxTriggers = document.querySelectorAll('.lightbox-trigger');

  function openLightbox(src, captionText) {
    if (!lightboxModal || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = captionText || 'Imagem ampliada';
    if (lightboxCaption) {
      lightboxCaption.textContent = captionText || '';
    }
    lightboxModal.classList.add('open');
    lightboxModal.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.remove('open');
    lightboxModal.setAttribute('aria-hidden', 'true');
  }

  lightboxTriggers.forEach((img) => {
    img.addEventListener('click', () => {
      openLightbox(img.src, img.alt);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    }
  });
});
