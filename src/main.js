import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let scene, camera, renderer, controls;
let dataBars = [];
let currentDataType = 'population';
let autoRotate = true;
let animationSpeed = 2;
let showLabels = true;

const countryData = [
  { name: '中国', lat: 35, lon: 105, value: 1444216107, gdp: 179632, temp: 15, internet: 71 },
  { name: '印度', lat: 20, lon: 79, value: 1393409033, gdp: 33851, temp: 25, internet: 50 },
  { name: '美国', lat: 38, lon: -97, value: 334914895, gdp: 254627, temp: 12, internet: 93 },
  { name: '印尼', lat: -1, lon: 120, value: 277534122, gdp: 13191, temp: 28, internet: 62 },
  { name: '巴基斯坦', lat: 30, lon: 70, value: 231402117, gdp: 3765, temp: 24, internet: 36 },
  { name: '巴西', lat: -10, lon: -55, value: 215313498, gdp: 192010, temp: 25, internet: 77 },
  { name: '尼日利亚', lat: 10, lon: 8, value: 218541212, gdp: 4774, temp: 27, internet: 45 },
  { name: '孟加拉', lat: 24, lon: 90, value: 169356251, gdp: 4659, temp: 26, internet: 38 },
  { name: '俄罗斯', lat: 60, lon: 100, value: 145102569, gdp: 18292, temp: 1, internet: 85 },
  { name: '墨西哥', lat: 24, lon: -102, value: 128900893, gdp: 14142, temp: 22, internet: 74 },
  { name: '日本', lat: 36, lon: 138, value: 125124989, gdp: 423114, temp: 15, internet: 93 },
  { name: '埃塞俄比亚', lat: 9, lon: 41, value: 123379924, gdp: 1266, temp: 22, internet: 24 },
  { name: '菲律宾', lat: 13, lon: 122, value: 115559009, gdp: 4043, temp: 28, internet: 67 },
  { name: '埃及', lat: 27, lon: 30, value: 104124440, gdp: 4767, temp: 24, internet: 71 },
  { name: '越南', lat: 16, lon: 108, value: 99461786, gdp: 4087, temp: 26, internet: 79 },
  { name: '德国', lat: 51, lon: 10, value: 84389445, gdp: 425994, temp: 10, internet: 92 },
  { name: '土耳其', lat: 39, lon: 35, value: 85471605, gdp: 9403, temp: 16, internet: 77 },
  { name: '伊朗', lat: 32, lon: 54, value: 87722359, gdp: 3885, temp: 20, internet: 79 },
  { name: '泰国', lat: 15, lon: 101, value: 71697030, gdp: 5449, temp: 28, internet: 65 },
  { name: '英国', lat: 55, lon: -3, value: 67886011, gdp: 307070, temp: 11, internet: 95 },
  { name: '法国', lat: 46, lon: 2, value: 67884277, gdp: 293444, temp: 12, internet: 87 },
  { name: '意大利', lat: 43, lon: 12, value: 60476220, gdp: 211357, temp: 14, internet: 84 },
  { name: '南非', lat: -29, lon: 25, value: 60041994, gdp: 7606, temp: 20, internet: 72 },
  { name: '坦桑尼亚', lat: -6, lon: 35, value: 63298550, gdp: 1161, temp: 25, internet: 33 },
  { name: '韩国', lat: 37, lon: 128, value: 51844834, gdp: 179854, temp: 13, internet: 97 },
  { name: '哥伦比亚', lat: 4, lon: -72, value: 51209564, gdp: 3436, temp: 25, internet: 73 },
  { name: '肯尼亚', lat: 1, lon: 38, value: 56356669, gdp: 1134, temp: 26, internet: 41 },
  { name: '西班牙', lat: 40, lon: -4, value: 47519628, gdp: 143541, temp: 16, internet: 93 },
  { name: '阿根廷', lat: -34, lon: -64, value: 45875947, gdp: 6328, temp: 17, internet: 88 },
  { name: '阿尔及利亚', lat: 28, lon: 3, value: 45350148, gdp: 5593, temp: 25, internet: 70 }
];

function init() {
  const container = document.getElementById('canvas-container');

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050510);

  camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 2000);
  camera.position.set(0, 80, 120);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.autoRotate = autoRotate;
  controls.autoRotateSpeed = 1;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
  directionalLight.position.set(50, 100, 50);
  scene.add(directionalLight);

  createGlobe();
  createDataVisualization();
  setupEventListeners();
  animate();
}

function createGlobe() {
  const globeGeometry = new THREE.SphereGeometry(50, 64, 64);
  const globeMaterial = new THREE.MeshBasicMaterial({
    color: 0x0a1628,
    wireframe: true,
    transparent: true,
    opacity: 0.3
  });
  const globe = new THREE.Mesh(globeGeometry, globeMaterial);
  scene.add(globe);

  const ringGeometry = new THREE.RingGeometry(52, 55, 64);
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x00b4d8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.2
  });
  const ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);

  const gridHelper = new THREE.GridHelper(200, 20, 0x1a3a5c, 0x0a1628);
  gridHelper.position.y = -60;
  scene.add(gridHelper);
}

function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

function createDataVisualization() {
  clearDataBars();

  const maxValue = Math.max(...countryData.map(d => d[currentDataType]));
  const heightMultiplier = parseFloat(document.getElementById('bar-height').value);

  countryData.forEach((country, index) => {
    const value = country[currentDataType];
    const normalizedValue = value / maxValue;
    const barHeight = normalizedValue * 30 * heightMultiplier;

    const position = latLonToVector3(country.lat, country.lon, 52);
    const color = getColorForValue(normalizedValue);

    const barGeometry = new THREE.CylinderGeometry(1.5, 1.5, barHeight, 8);
    const barMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.8
    });
    const bar = new THREE.Mesh(barGeometry, barMaterial);

    bar.position.copy(position);
    bar.position.y += barHeight / 2;

    const dir = position.clone().normalize();
    bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    bar.userData = {
      country: country,
      originalHeight: barHeight,
      basePosition: position.clone()
    };

    dataBars.push(bar);
    scene.add(bar);

    if (showLabels) {
      const labelSprite = createLabel(country.name);
      labelSprite.position.copy(position);
      labelSprite.position.y += barHeight + 3;
      labelSprite.userData = { targetBar: bar };
      dataBars.push(labelSprite);
      scene.add(labelSprite);
    }
  });

  updateStats();
}

function createLabel(text) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = 256;
  canvas.height = 64;

  context.fillStyle = 'rgba(0, 0, 0, 0)';
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.font = 'bold 24px Arial';
  context.fillStyle = '#00b4d8';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvas.width / 2, canvas.height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMaterial = new THREE.SpriteMaterial({
    map: texture,
    transparent: true
  });
  const sprite = new THREE.Sprite(spriteMaterial);
  sprite.scale.set(8, 2, 1);

  return sprite;
}

function getColorForValue(value) {
  const colors = [
    new THREE.Color(0x00b4d8),
    new THREE.Color(0x0077b6),
    new THREE.Color(0x023e8a),
    new THREE.Color(0x03045e)
  ];

  const index = Math.min(Math.floor(value * colors.length), colors.length - 1);
  return colors[index];
}

function clearDataBars() {
  dataBars.forEach(bar => {
    scene.remove(bar);
  });
  dataBars = [];
}

function updateStats() {
  const maxCountry = countryData.reduce((max, c) =>
    c[currentDataType] > max[currentDataType] ? c : max
  );
  const maxDisplay = currentDataType === 'gdp'
    ? `$${(maxCountry[currentDataType] / 1000).toFixed(1)}万亿`
    : currentDataType === 'internet'
      ? `${maxCountry[currentDataType]}%`
      : `${(maxCountry[currentDataType] / 100000000).toFixed(1)}亿`;

  document.getElementById('max-value').textContent = `${maxDisplay} (${maxCountry.name})`;
  document.getElementById('data-points').textContent = countryData.length;
  document.getElementById('viz-mode').textContent = '3D柱状';
}

function setupEventListeners() {
  document.querySelectorAll('.data-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.data-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentDataType = btn.dataset.type;
      createDataVisualization();
    });
  });

  document.getElementById('bar-height').addEventListener('input', (e) => {
    createDataVisualization();
  });

  document.getElementById('anim-speed').addEventListener('input', (e) => {
    animationSpeed = parseFloat(e.target.value);
    controls.autoRotateSpeed = animationSpeed / 2;
  });

  document.getElementById('show-labels').addEventListener('change', (e) => {
    showLabels = e.target.checked;
    createDataVisualization();
  });

  document.getElementById('auto-rotate').addEventListener('change', (e) => {
    autoRotate = e.target.checked;
    controls.autoRotate = autoRotate;
  });

  const canvas = document.getElementById('canvas-container');
  canvas.addEventListener('click', onMouseClick);

  window.addEventListener('resize', onWindowResize);
}

function onMouseClick(event) {
  const container = document.getElementById('canvas-container');
  const rect = container.getBoundingClientRect();
  const mouse = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  );

  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(mouse, camera);

  const bars = dataBars.filter(d => d.type === 'Mesh');
  const intersects = raycaster.intersectObjects(bars);

  if (intersects.length > 0) {
    const selected = intersects[0].object;
    const country = selected.userData.country;

    if (country) {
      displayCountryInfo(country);
    }
  }
}

function displayCountryInfo(country) {
  const infoDiv = document.getElementById('region-info');
  const populationStr = (country.population / 100000000).toFixed(2) + '亿';
  const gdpStr = '$' + country.gdp.toLocaleString();
  const tempStr = country.temperature + '°C';
  const internetStr = country.internet + '%';

  infoDiv.innerHTML = `
    <div class="region-name">${country.name}</div>
    <div class="region-detail">👥 人口: ${populationStr}</div>
    <div class="region-detail">💰 GDP: ${gdpStr}</div>
    <div class="region-detail">🌡️ 平均温度: ${tempStr}</div>
    <div class="region-detail">🌐 互联网渗透: ${internetStr}</div>
  `;
}

function onWindowResize() {
  const container = document.getElementById('canvas-container');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  const time = Date.now() * 0.001 * animationSpeed;

  dataBars.forEach((bar, index) => {
    if (bar.type === 'Mesh') {
      const baseY = bar.userData.basePosition.y;
      const height = bar.userData.originalHeight;
      const pulse = Math.sin(time * 2 + index * 0.5) * 0.5;
      bar.scale.y = 1 + pulse * 0.1;
      bar.position.y = baseY + (height * bar.scale.y) / 2;
    }
  });

  controls.update();
  renderer.render(scene, camera);
}

init();