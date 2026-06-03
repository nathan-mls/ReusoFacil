(function () {
  const FALLBACK = { lat: -23.5505, lng: -46.6333 };

  const KEYWORDS = {
    'plástico': 'coleta plastico',
    'vidro': 'coleta vidro',
    'eletrôn': 'descarte eletronico',
    'orgân': 'coleta organico compostagem',
    'têxtil': 'coleta textil roupa',
  };

  const KEYWORDS_TODOS = ['ecoponto', 'coleta seletiva', 'reciclagem'];

  let map, placesService, autocomplete;
  let userLat = null, userLng = null, searchLat = null, searchLng = null;
  const marcadores = {};
  let pontos = [], selectedId = null, query = '', filtro = 'todos';

  const elSearch = document.getElementById('mapaSearch');
  const elDetail = document.getElementById('mapaDetailCard');
  const elList = document.getElementById('mapaPointList');
  const elEmpty = document.getElementById('mapaEmpty');
  const filterBtns = document.querySelectorAll('.filter-btn');

  function haversine(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.asin(Math.sqrt(a));
  }

  function formatarDistancia(km) {
    return km < 1
      ? `${Math.round(km * 1000)} m`
      : `${km.toFixed(1).replace('.', ',')} km`;
  }

  function mapearPonto(place, index) {
    const loc = place.geometry.location;
    const lat = loc.lat();
    const lng = loc.lng();
    const dist = haversine(userLat, userLng, lat, lng);
    const aberto = place.opening_hours?.isOpen() ?? null;

    return {
      id: place.place_id || `ponto-${index}`,
      name: place.name,
      emoji: '♻',
      mats: 'Coleta seletiva',
      lat,
      lng,
      distKm: dist,
      dist: formatarDistancia(dist),
      status: aberto === false ? 'soon' : 'open',
      hours: aberto === true ? 'Aberto agora'
        : aberto === false ? 'Fechado'
          : 'Horário não informado',
      addr: place.vicinity || 'Endereço não disponível',
    };
  }

  function getVisiveis() {
    if (!query) return pontos;
    const q = query.toLowerCase();
    return pontos.filter(p =>
      p.name.toLowerCase().includes(q) || p.addr.toLowerCase().includes(q)
    );
  }

  function iconePonto(ativo, visivel) {
    return {
      path: google.maps.SymbolPath.CIRCLE,
      scale: ativo ? 16 : 13,
      fillColor: ativo ? '#145C25' : '#1A6B2E',
      fillOpacity: visivel ? 1 : 0.25,
      strokeColor: '#ffffff',
      strokeWeight: 3,
    };
  }

  function limparMarcadores() {
    Object.values(marcadores).forEach(m => m.setMap(null));
    Object.keys(marcadores).forEach(k => delete marcadores[k]);
  }

  function sincronizarMarcadores(visivelIds) {
    pontos.forEach(p => {
      const ativo = p.id === selectedId;
      const icon = iconePonto(ativo, visivelIds.has(p.id));

      if (marcadores[p.id]) {
        marcadores[p.id].setIcon(icon);
        marcadores[p.id].setZIndex(ativo ? 10 : 1);
        return;
      }

      const m = new google.maps.Marker({
        position: { lat: p.lat, lng: p.lng },
        map,
        title: p.name,
        icon,
        zIndex: ativo ? 10 : 1,
      });
      m.addListener('click', () => selecionar(p.id));
      marcadores[p.id] = m;
    });
  }

  function renderDetalhe() {
    const p = pontos.find(pt => pt.id === selectedId);
    if (!p) {
      elDetail.innerHTML = '';
      elDetail.style.display = 'none';
      return;
    }
    elDetail.style.display = '';
    elDetail.innerHTML = `
      <div class="mapa-detail-header">
        <div>
          <p class="mapa-detail-name">${p.name}</p>
          <p class="mapa-detail-addr">${p.addr}</p>
        </div>
        <span class="mapa-status-badge ${p.status}">${p.hours}</span>
      </div>
      <p class="mapa-detail-mats">${p.mats}</p>
      <div class="mapa-detail-actions">
        <button type="button" class="btn-como-chegar" title="Abrir rota no Google Maps">Como chegar</button>
        <button type="button" class="btn-salvar-ponto" title="Salvar ponto de coleta nos favoritos">Salvar</button>
      </div>
    `;

  }

  function renderLista(visiveis) {
    elList.innerHTML = '';

    if (visiveis.length === 0) {
      elList.style.display = 'none';
      elEmpty.style.display = 'block';
      return;
    }

    elList.style.display = '';
    elEmpty.style.display = 'none';

    visiveis
      .filter(p => p.id !== selectedId)
      .forEach(p => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mapa-point-item';
        btn.title = `Ver detalhes de ${p.name}`;
        btn.innerHTML = `
          <div class="mapa-point-icon">${p.emoji}</div>
          <div class="mapa-point-info">
            <p class="mapa-point-name">${p.name}</p>
            <p class="mapa-point-mats">${p.addr}</p>
          </div>
          <span class="mapa-point-dist">${p.dist}</span>
        `;
        btn.addEventListener('click', () => selecionar(p.id));
        elList.appendChild(btn);
      });
  }

  function render() {
    const visiveis = getVisiveis();
    const visivelIds = new Set(visiveis.map(p => p.id));
    sincronizarMarcadores(visivelIds);
    renderDetalhe();
    renderLista(visiveis);
  }

  function calcularHoras(openingHours) {
    if (!openingHours) return null;
    const aberto = openingHours.isOpen();
    if (!aberto) return { status: 'soon', hours: 'Fechado' };

    const now      = new Date();
    const periods  = openingHours.periods;
    if (!periods)  return { status: 'open', hours: 'Aberto agora' };

    const periodo = periods.find(p => p.open.day === now.getDay());
    if (!periodo?.close) return { status: 'open', hours: 'Aberto agora' };

    const fechaH    = parseInt(periodo.close.time.slice(0, 2));
    const fechaM    = parseInt(periodo.close.time.slice(2));
    const nowMin    = now.getHours() * 60 + now.getMinutes();
    const fechaMin  = fechaH * 60 + fechaM;
    const restantes = fechaMin - nowMin;

    if (restantes <= 30 && restantes > 0) {
      return { status: 'soon', hours: `Fecha em ${restantes} min` };
    }
    return {
      status: 'open',
      hours:  `Fecha às ${String(fechaH).padStart(2, '0')}:${String(fechaM).padStart(2, '0')}`,
    };
  }

  function buscarDetalhes(id) {
    placesService.getDetails(
      { placeId: id, fields: ['opening_hours'] },
      (place, status) => {
        if (status !== google.maps.places.PlacesServiceStatus.OK) return;
        const ponto = pontos.find(p => p.id === id);
        if (!ponto || ponto.id !== selectedId) return;

        const resultado = calcularHoras(place.opening_hours);
        if (!resultado) return;
        ponto.status = resultado.status;
        ponto.hours  = resultado.hours;
        renderDetalhe();
      }
    );
  }

  function selecionar(id) {
    selectedId = id;
    const p = pontos.find(pt => pt.id === id);
    if (p && map) map.panTo({ lat: p.lat, lng: p.lng });
    render();
    if (p) buscarDetalhes(id);
  }

  function mostrarCarregando() {
    elDetail.innerHTML = '';
    elDetail.style.display = 'none';
    elList.innerHTML = '<p class="mapa-loading">Buscando pontos próximos...</p>';
    elList.style.display = '';
    elEmpty.style.display = 'none';
  }

  function aplicarResultados(results) {
    if (!results.length) {
      elDetail.innerHTML = '';
      elDetail.style.display = 'none';
      elList.innerHTML = '';
      elList.style.display = 'none';
      elEmpty.style.display = 'block';
      return;
    }
    pontos = results.slice(0, 10).map(mapearPonto).sort((a, b) => a.distKm - b.distKm);
    selectedId = pontos[0].id;
    render();
  }

  function buscarPontos() {
    mostrarCarregando();
    limparMarcadores();
    pontos = [];
    selectedId = null;

    const params = { location: { lat: searchLat, lng: searchLng }, radius: 5000 };

    if (filtro === 'todos') {
      const placeIds = new Set();
      const combined = [];
      let pendentes = KEYWORDS_TODOS.length;

      KEYWORDS_TODOS.forEach(keyword => {
        placesService.nearbySearch({ ...params, keyword }, (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.OK && results) {
            results.forEach(place => {
              if (!placeIds.has(place.place_id)) {
                placeIds.add(place.place_id);
                combined.push(place);
              }
            });
          }
          if (--pendentes === 0) aplicarResultados(combined);
        });
      });
    } else {
      placesService.nearbySearch({ ...params, keyword: KEYWORDS[filtro] }, (results, status) => {
        aplicarResultados(status === google.maps.places.PlacesServiceStatus.OK ? results : []);
      });
    }
  }

  elSearch.addEventListener('input', function () {
    query = this.value;
    render();
  });

  elDetail.addEventListener('click', e => {
    if (!e.target.closest('.btn-como-chegar')) return;
    const p = pontos.find(pt => pt.id === selectedId);
    if (!p) return;
    const origem = (userLat && userLng) ? `&origin=${userLat},${userLng}` : '';
    window.open(
      `https://www.google.com/maps/dir/?api=1${origem}&destination=${p.lat},${p.lng}`,
      '_blank'
    );
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      filtro = this.dataset.filter;
      if (searchLat !== null) buscarPontos();
    });
  });

  window.initMapa = function () {
    function iniciar(lat, lng) {
      userLat = lat;
      userLng = lng;
      searchLat = lat;
      searchLng = lng;

      map = new google.maps.Map(document.getElementById('mapaGoogle'), {
        center: { lat, lng },
        zoom: 14,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      placesService = new google.maps.places.PlacesService(map);

      autocomplete = new google.maps.places.Autocomplete(elSearch, {
        types: ['geocode'],
        componentRestrictions: { country: 'BR' },
        fields: ['geometry', 'name'],
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place.geometry) return;
        searchLat = place.geometry.location.lat();
        searchLng = place.geometry.location.lng();
        query = '';
        map.panTo({ lat: searchLat, lng: searchLng });
        map.setZoom(14);
        buscarPontos();
      });

      new google.maps.Marker({
        position: { lat, lng },
        map,
        title: 'Você',
        zIndex: 20,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#3b82f6',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
      });

      buscarPontos();
    }

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => iniciar(pos.coords.latitude, pos.coords.longitude),
        () => iniciar(FALLBACK.lat, FALLBACK.lng)
      );
    } else {
      iniciar(FALLBACK.lat, FALLBACK.lng);
    }
  };
})();