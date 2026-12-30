import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { cn } from '../lib/utils';

export interface CelestialBodySpec {
  id: string;
  name: string;
  englishName: string;
  typeLabel: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  rotationSpeed: number;
  tiltDeg: number;
  baseColor: string;
  secondaryColor: string;
  accentColor: string;
  hasAtmosphere?: boolean;
  atmosphereColor?: string;
  hasClouds?: boolean;
  hasMoon?: boolean;
  hasRings?: boolean;
  ringInner?: number;
  ringOuter?: number;
  distanceLabel: string;
  diameterLabel: string;
  periodLabel: string;
  temperatureLabel: string;
  moonsCountLabel: string;
  fact: string;
}

export const SOLAR_BODIES: CelestialBodySpec[] = [
  {
    id: 'sun',
    name: 'მზე',
    englishName: 'Sun',
    typeLabel: 'ყვითელი ჯუჯა ვარსკვლავი',
    radius: 3.1,
    orbitRadius: 0,
    orbitSpeed: 0,
    rotationSpeed: 0.14,
    tiltDeg: 7.2,
    baseColor: '#FFB830',
    secondaryColor: '#FF6B00',
    accentColor: '#FFE599',
    distanceLabel: 'სისტემის ცენტრი',
    diameterLabel: '1,392,700 კმ',
    periodLabel: '25.4 დღე (ღერძი)',
    temperatureLabel: '5,500°C (ზედაპირი)',
    moonsCountLabel: '8 პლანეტა',
    fact: 'მზე მთელი მზის სისტემის მასის 99.8%-ს მოიცავს და ყოველ წამში 600 მილიონ ტონა წყალბადს გარდაქმნის ჰელიუმად.',
  },
  {
    id: 'mercury',
    name: 'მერკური',
    englishName: 'Mercury',
    typeLabel: 'კლდოვანი პლანეტა',
    radius: 0.45,
    orbitRadius: 6.2,
    orbitSpeed: 1.45,
    rotationSpeed: 0.18,
    tiltDeg: 0.03,
    baseColor: '#A39E96',
    secondaryColor: '#69645E',
    accentColor: '#D1CCC4',
    distanceLabel: '57.9 მლნ კმ',
    diameterLabel: '4,879 კმ',
    periodLabel: '88 დღე',
    temperatureLabel: '-180°C … +430°C',
    moonsCountLabel: '0 მთვარე',
    fact: 'მერკური მზესთან ყველაზე ახლოს მდებარე პლანეტაა, თუმცა სქელი ატმოსფეროს არქონის გამო ღამით ძლიერ ცივდება.',
  },
  {
    id: 'venus',
    name: 'ვენერა',
    englishName: 'Venus',
    typeLabel: 'კლდოვანი პლანეტა',
    radius: 0.72,
    orbitRadius: 9.0,
    orbitSpeed: 1.02,
    rotationSpeed: -0.09,
    tiltDeg: 177.4,
    baseColor: '#E8B878',
    secondaryColor: '#C28243',
    accentColor: '#F5D8A9',
    hasAtmosphere: true,
    atmosphereColor: '#F6C270',
    distanceLabel: '108.2 მლნ კმ',
    diameterLabel: '12,104 კმ',
    periodLabel: '225 დღე',
    temperatureLabel: '+465°C',
    moonsCountLabel: '0 მთვარე',
    fact: 'ვენერა სხვა პლანეტების საპირისპირო მხარეს ბრუნავს და მზის სისტემის ყველაზე ცხელი პლანეტაა სქელი CO2 ატმოსფეროს გამო.',
  },
  {
    id: 'earth',
    name: 'დედამიწა',
    englishName: 'Earth',
    typeLabel: 'კლდოვანი პლანეტა',
    radius: 0.78,
    orbitRadius: 12.6,
    orbitSpeed: 0.78,
    rotationSpeed: 0.9,
    tiltDeg: 23.4,
    baseColor: '#2B6CE0',
    secondaryColor: '#2D8A56',
    accentColor: '#91C4FF',
    hasAtmosphere: true,
    atmosphereColor: '#5DA9FF',
    hasClouds: true,
    hasMoon: true,
    distanceLabel: '149.6 მლნ კმ (1 AU)',
    diameterLabel: '12,742 კმ',
    periodLabel: '365.25 დღე',
    temperatureLabel: '+15°C (საშუალო)',
    moonsCountLabel: '1 მთვარე',
    fact: 'ერთადერთი ცნობილი პლანეტა ზედაპირზე სტაბილური თხევადი ოკეანეებით და სიცოცხლისთვის ვარგისი აზოტ-ჟანგბადის ატმოსფეროთი.',
  },
  {
    id: 'mars',
    name: 'მარსი',
    englishName: 'Mars',
    typeLabel: 'კლდოვანი პლანეტა',
    radius: 0.56,
    orbitRadius: 16.4,
    orbitSpeed: 0.61,
    rotationSpeed: 0.85,
    tiltDeg: 25.2,
    baseColor: '#D4623B',
    secondaryColor: '#8B331B',
    accentColor: '#F0A47E',
    hasAtmosphere: true,
    atmosphereColor: '#E48155',
    distanceLabel: '227.9 მლნ კმ',
    diameterLabel: '6,779 კმ',
    periodLabel: '687 დღე',
    temperatureLabel: '-63°C (საშუალო)',
    moonsCountLabel: '2 მთვარე',
    fact: 'მარსზე მდებარეობს მზის სისტემის უმაღლესი ვულკანი ოლიმპუს მონსი, რომელიც 21.9 კმ სიმაღლეს აღწევს.',
  },
  {
    id: 'jupiter',
    name: 'იუპიტერი',
    englishName: 'Jupiter',
    typeLabel: 'გაზის გიგანტი',
    radius: 1.72,
    orbitRadius: 23.8,
    orbitSpeed: 0.34,
    rotationSpeed: 1.65,
    tiltDeg: 3.1,
    baseColor: '#D9A773',
    secondaryColor: '#9C5C38',
    accentColor: '#F2DEC0',
    hasAtmosphere: true,
    atmosphereColor: '#D9A978',
    hasMoon: true,
    distanceLabel: '778.5 მლნ კმ',
    diameterLabel: '139,820 კმ',
    periodLabel: '11.9 წელი',
    temperatureLabel: '-110°C (ღრუბლები)',
    moonsCountLabel: '95 მთვარე',
    fact: 'იუპიტერი იმდენად მასიურია, რომ დანარჩენი შვიდი პლანეტის ჯამურ მასაზე ორჯერ მეტს იწონის.',
  },
  {
    id: 'saturn',
    name: 'სატურნი',
    englishName: 'Saturn',
    typeLabel: 'გაზის გიგანტი',
    radius: 1.42,
    orbitRadius: 31.2,
    orbitSpeed: 0.24,
    rotationSpeed: 1.45,
    tiltDeg: 26.7,
    baseColor: '#E3C88E',
    secondaryColor: '#B5965C',
    accentColor: '#F5E7C4',
    hasAtmosphere: true,
    atmosphereColor: '#EAD09C',
    hasRings: true,
    ringInner: 1.85,
    ringOuter: 3.15,
    distanceLabel: '1.43 მლრდ კმ',
    diameterLabel: '116,460 კმ',
    periodLabel: '29.5 წელი',
    temperatureLabel: '-140°C (ღრუბლები)',
    moonsCountLabel: '146 მთვარე',
    fact: 'სატურნის საშუალო სიმკვრივე წყალზე დაბალია, ხოლო მისი ყინულოვანი რგოლები 280,000 კმ სიგანეზე იშლება.',
  },
  {
    id: 'uranus',
    name: 'ურანი',
    englishName: 'Uranus',
    typeLabel: 'ყინულის გიგანტი',
    radius: 1.02,
    orbitRadius: 37.8,
    orbitSpeed: 0.16,
    rotationSpeed: -1.1,
    tiltDeg: 97.8,
    baseColor: '#7BE0E8',
    secondaryColor: '#4BA4B2',
    accentColor: '#C5F7FA',
    hasAtmosphere: true,
    atmosphereColor: '#8DF0F7',
    hasRings: true,
    ringInner: 1.28,
    ringOuter: 1.62,
    distanceLabel: '2.87 მლრდ კმ',
    diameterLabel: '50,724 კმ',
    periodLabel: '84 წელი',
    temperatureLabel: '-195°C',
    moonsCountLabel: '28 მთვარე',
    fact: 'ურანი გვერდულად ბრუნავს, თითქოს 98 გრადუსით გადახრილი გორავს თავის ორბიტაზე.',
  },
  {
    id: 'neptune',
    name: 'ნეპტუნი',
    englishName: 'Neptune',
    typeLabel: 'ყინულის გიგანტი',
    radius: 0.98,
    orbitRadius: 43.4,
    orbitSpeed: 0.12,
    rotationSpeed: 1.2,
    tiltDeg: 28.3,
    baseColor: '#3B6BFF',
    secondaryColor: '#1E3C9E',
    accentColor: '#8FB2FF',
    hasAtmosphere: true,
    atmosphereColor: '#4E82FF',
    distanceLabel: '4.50 მლრდ კმ',
    diameterLabel: '49,244 კმ',
    periodLabel: '165 წელი',
    temperatureLabel: '-200°C',
    moonsCountLabel: '16 მთვარე',
    fact: 'ნეპტუნზე მზის სისტემაში ყველაზე ძლიერი ქარები ქრის, რომელთა სიჩქარე 2,100 კმ/სთ-ს აღწევს.',
  },
];

// Reusable math objects allocated once at module scope (zero GC inside render tick)
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _vec3C = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();

function createPlanetTexture(
  spec: CelestialBodySpec,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, spec.secondaryColor);
    grad.addColorStop(0.5, spec.baseColor);
    grad.addColorStop(1, spec.secondaryColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (spec.id === 'sun') {
      for (let i = 0; i < 240; i++) {
        const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * canvas.width;
        const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * canvas.height;
        const r = 6 + (i % 18);
        const rad = ctx.createRadialGradient(x, y, 1, x, y, r);
        rad.addColorStop(0, i % 3 === 0 ? '#FFF2B2' : '#FF7A00');
        rad.addColorStop(1, 'rgba(255, 184, 48, 0)');
        ctx.fillStyle = rad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (spec.id === 'earth') {
      // Deep ocean variation + continents + polar caps
      ctx.fillStyle = '#1E52B8';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const blobs = [
        [110, 95, 58, 36],
        [150, 145, 36, 48],
        [270, 82, 74, 34],
        [310, 132, 50, 42],
        [410, 158, 42, 26],
      ];
      blobs.forEach(([x, y, rx, ry], idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#2E8B57' : '#4E9A51';
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, idx * 0.4, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = '#EDF4FF';
      ctx.fillRect(0, 0, canvas.width, 16);
      ctx.fillRect(0, canvas.height - 16, canvas.width, 16);
    } else if (spec.id === 'jupiter' || spec.id === 'saturn' || spec.id === 'uranus' || spec.id === 'neptune') {
      // Atmospheric bands
      const bandCount = spec.id === 'jupiter' ? 14 : 9;
      for (let i = 0; i < bandCount; i++) {
        const y = (i / bandCount) * canvas.height;
        const h = canvas.height / bandCount;
        ctx.fillStyle = i % 2 === 0 ? spec.baseColor : spec.secondaryColor;
        ctx.globalAlpha = 0.55;
        ctx.fillRect(0, y, canvas.width, h);
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = spec.accentColor;
        ctx.fillRect(0, y + h * 0.35, canvas.width, h * 0.22);
      }
      ctx.globalAlpha = 1;
      if (spec.id === 'jupiter') {
        // Great Red Spot
        ctx.fillStyle = '#C94E2C';
        ctx.beginPath();
        ctx.ellipse(320, 158, 28, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F2C094';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else {
      // Rocky cratered bodies (Mercury, Mars, Venus)
      for (let i = 0; i < 65; i++) {
        const x = ((i * 73) % 490) + 11;
        const y = ((i * 41) % 210) + 22;
        const r = 4 + (i % 14);
        ctx.fillStyle = i % 2 === 0 ? spec.secondaryColor : spec.accentColor;
        ctx.globalAlpha = 0.32;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (spec.id === 'mars') {
        ctx.fillStyle = '#F7EFEA';
        ctx.fillRect(0, 0, canvas.width, 12);
        ctx.fillRect(0, canvas.height - 12, canvas.width, 12);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createCloudsTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 90; i++) {
      const x = ((i * 89) % 500) + 6;
      const y = ((i * 53) % 220) + 18;
      const rx = 18 + (i % 24);
      const ry = 5 + (i % 8);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createRingTexture(spec: CelestialBodySpec, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
    if (spec.id === 'saturn') {
      grad.addColorStop(0, 'rgba(234, 208, 156, 0.05)');
      grad.addColorStop(0.2, 'rgba(227, 200, 142, 0.65)');
      grad.addColorStop(0.45, 'rgba(245, 231, 196, 0.9)');
      grad.addColorStop(0.55, 'rgba(60, 50, 35, 0.18)');
      grad.addColorStop(0.75, 'rgba(210, 180, 125, 0.78)');
      grad.addColorStop(1, 'rgba(210, 180, 125, 0.05)');
    } else {
      grad.addColorStop(0, 'rgba(139, 240, 247, 0.05)');
      grad.addColorStop(0.5, 'rgba(139, 240, 247, 0.42)');
      grad.addColorStop(1, 'rgba(139, 240, 247, 0.05)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

interface SolarSystem3DProps {
  selectedBodyId?: string;
  onSelectBody?: (body: CelestialBodySpec) => void;
}

export function SolarSystem3D({ selectedBodyId, onSelectBody }: SolarSystem3DProps) {
  const canvasMountRef = useRef<HTMLDivElement>(null);

  const [activeId, setActiveId] = useState<string>(selectedBodyId || 'earth');
  const [playing, setPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [dockExpanded, setDockExpanded] = useState(true);

  // Sync controlled prop without tearing down WebGL
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const speedRef = useRef(speedMultiplier);
  speedRef.current = speedMultiplier;
  const showOrbitsRef = useRef(showOrbits);
  showOrbitsRef.current = showOrbits;
  const onSelectRef = useRef(onSelectBody);
  onSelectRef.current = onSelectBody;

  const focusRequestRef = useRef<{ id: string; resetOverview?: boolean } | null>({
    id: selectedBodyId || 'sun',
    resetOverview: !selectedBodyId,
  });

  useEffect(() => {
    if (selectedBodyId) {
      setActiveId(selectedBodyId);
      focusRequestRef.current = { id: selectedBodyId };
    }
  }, [selectedBodyId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h' && document.activeElement?.tagName !== 'INPUT') {
        setDockExpanded((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    // 1. Software-WebGL Probe per Three.js skill directives
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = Math.max(mount.clientWidth, 320);
    const height = Math.max(mount.clientHeight, 440);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // 2. Scene, Camera, Fog & Studio Environment (RoomEnvironment)
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#050816');
    scene.fog = new THREE.FogExp2('#050816', 0.0042);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.2, 420);
    camera.position.set(0, 26, 56);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.minDistance = 4;
    controls.maxDistance = 135;
    controls.maxPolarAngle = Math.PI * 0.85;

    // 3. Lighting Rig (Warm Sun key + Cool Hemisphere fill + Rim backlight)
    const sunLight = new THREE.PointLight('#FFE7B8', 3.4, 240, 0.65);
    sunLight.position.set(0, 0, 0);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight('#5C88FF', '#090E21', 0.65);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight('#8957F5', 0.45);
    rimLight.position.set(-45, 32, -38);
    scene.add(rimLight);

    // Track disposable resources cleanly
    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];
    const texturesToDispose: THREE.Texture[] = [];

    // 4. Deep-Space Starfield (InstancedMesh > 20 identical objects)
    const starCount = 650;
    const starGeo = new THREE.OctahedronGeometry(0.14, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    geometriesToDispose.push(starGeo);
    materialsToDispose.push(starMat);

    const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const dist = 75 + ((i * 97) % 115);
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      _vec3A.set(
        dist * Math.sin(phi) * Math.cos(theta),
        dist * Math.cos(phi),
        dist * Math.sin(phi) * Math.sin(theta)
      );
      const s = 0.55 + ((i * 19) % 100) * 0.012;
      _scale.set(s, s, s);
      _quat.identity();
      _mat4.compose(_vec3A, _quat, _scale);
      starMesh.setMatrixAt(i, _mat4);
      _color.set(i % 7 === 0 ? '#A9C8FF' : i % 11 === 0 ? '#FFE2A8' : '#E8EEFF');
      starMesh.setColorAt(i, _color);
    }
    starMesh.instanceMatrix.needsUpdate = true;
    if (starMesh.instanceColor) starMesh.instanceColor.needsUpdate = true;
    starMesh.computeBoundingSphere();
    scene.add(starMesh);

    // 5. Asteroid Belt between Mars (16.4) & Jupiter (23.8)
    const asteroidCount = 240;
    const asteroidGeo = new THREE.DodecahedronGeometry(0.16, 0);
    const asteroidMat = new THREE.MeshStandardMaterial({
      color: '#8D8983',
      roughness: 0.88,
      metalness: 0.14,
    });
    geometriesToDispose.push(asteroidGeo);
    materialsToDispose.push(asteroidMat);

    const asteroidBelt = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
    for (let i = 0; i < asteroidCount; i++) {
      const angle = (i / asteroidCount) * Math.PI * 2 + (i % 5) * 0.13;
      const r = 19.2 + ((i * 29) % 24) * 0.11;
      const y = (((i * 17) % 20) - 10) * 0.065;
      _vec3A.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      const scaleJitter = 0.85 + ((i * 31) % 30) * 0.015;
      _scale.set(scaleJitter, scaleJitter * 0.78, scaleJitter * 1.1);
      _euler.set(i * 0.4, i * 0.7, i * 0.2);
      _quat.setFromEuler(_euler);
      _mat4.compose(_vec3A, _quat, _scale);
      asteroidBelt.setMatrixAt(i, _mat4);
      _color.set(i % 2 === 0 ? '#9E968E' : '#736D66');
      asteroidBelt.setColorAt(i, _color);
    }
    asteroidBelt.instanceMatrix.needsUpdate = true;
    if (asteroidBelt.instanceColor) asteroidBelt.instanceColor.needsUpdate = true;
    asteroidBelt.computeBoundingSphere();
    scene.add(asteroidBelt);

    // 6. Build Composite Celestial Body Groups (3+ parts each + proxy click layers)
    interface BodyRuntime {
      spec: CelestialBodySpec;
      pivot: THREE.Group;
      bodyGroup: THREE.Group;
      spinMesh: THREE.Mesh;
      cloudMesh?: THREE.Mesh;
      moonPivot?: THREE.Group;
      orbitRing?: THREE.LineLoop;
      angle: number;
    }

    const runtimes: BodyRuntime[] = [];
    const clickableProxies: THREE.Mesh[] = [];
    const orbitLines: THREE.LineLoop[] = [];
    const sharedCloudTex = createCloudsTexture(maxAniso);
    texturesToDispose.push(sharedCloudTex);

    SOLAR_BODIES.forEach((spec, idx) => {
      const pivot = new THREE.Group();
      scene.add(pivot);

      const bodyGroup = new THREE.Group();
      bodyGroup.position.set(spec.orbitRadius, 0, 0);
      bodyGroup.rotation.z = THREE.MathUtils.degToRad(spec.tiltDeg);
      pivot.add(bodyGroup);

      // Orbit path ring
      let orbitRing: THREE.LineLoop | undefined;
      if (spec.orbitRadius > 0) {
        const segs = 128;
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < segs; i++) {
          const theta = (i / segs) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(theta) * spec.orbitRadius, 0, Math.sin(theta) * spec.orbitRadius));
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const orbitMat = new THREE.LineBasicMaterial({
          color: spec.id === 'earth' ? '#3478F6' : '#5871B5',
          transparent: true,
          opacity: spec.id === 'earth' ? 0.52 : 0.26,
        });
        geometriesToDispose.push(orbitGeo);
        materialsToDispose.push(orbitMat);
        orbitRing = new THREE.LineLoop(orbitGeo, orbitMat);
        scene.add(orbitRing);
        orbitLines.push(orbitRing);
      }

      // Primary sphere + procedural CanvasTexture
      const tex = createPlanetTexture(spec, maxAniso);
      texturesToDispose.push(tex);
      const sphereGeo = new THREE.SphereGeometry(spec.radius, 36, 28);
      geometriesToDispose.push(sphereGeo);

      const sphereMat =
        spec.id === 'sun'
          ? new THREE.MeshStandardMaterial({
              map: tex,
              emissive: new THREE.Color('#FF9B24'),
              emissiveMap: tex,
              emissiveIntensity: 1.55,
              roughness: 0.4,
              metalness: 0.0,
            })
          : new THREE.MeshStandardMaterial({
              map: tex,
              roughness: spec.id === 'earth' ? 0.48 : 0.78,
              metalness: spec.id === 'mercury' ? 0.15 : 0.05,
            });
      materialsToDispose.push(sphereMat);

      const spinMesh = new THREE.Mesh(sphereGeo, sphereMat);
      bodyGroup.add(spinMesh);

      // Secondary layer: Corona / Atmosphere Halo
      if (spec.id === 'sun') {
        const coronaGeo = new THREE.SphereGeometry(spec.radius * 1.16, 28, 20);
        const coronaMat = new THREE.MeshBasicMaterial({
          color: '#FFA838',
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          side: THREE.BackSide,
        });
        const flareTorusGeo = new THREE.TorusGeometry(spec.radius * 1.24, 0.05, 8, 64);
        const flareTorusMat = new THREE.MeshBasicMaterial({
          color: '#FFD37A',
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
        });
        geometriesToDispose.push(coronaGeo, flareTorusGeo);
        materialsToDispose.push(coronaMat, flareTorusMat);

        const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
        const flareRing = new THREE.Mesh(flareTorusGeo, flareTorusMat);
        flareRing.rotation.x = Math.PI * 0.46;
        bodyGroup.add(coronaMesh, flareRing);
      } else if (spec.hasAtmosphere) {
        const atmoGeo = new THREE.SphereGeometry(spec.radius * 1.09, 28, 20);
        const atmoMat = new THREE.MeshBasicMaterial({
          color: spec.atmosphereColor ?? '#6EA8FF',
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          side: THREE.BackSide,
        });
        geometriesToDispose.push(atmoGeo);
        materialsToDispose.push(atmoMat);
        bodyGroup.add(new THREE.Mesh(atmoGeo, atmoMat));
      }

      // Accent rim / equatorial collar for composite silhouette richness
      if (spec.id !== 'sun') {
        const markerGeo = new THREE.TorusGeometry(spec.radius * 1.03, 0.015, 6, 48);
        const markerMat = new THREE.MeshStandardMaterial({
          color: spec.accentColor,
          roughness: 0.3,
          metalness: 0.5,
          transparent: true,
          opacity: 0.3,
        });
        geometriesToDispose.push(markerGeo);
        materialsToDispose.push(markerMat);
        const collar = new THREE.Mesh(markerGeo, markerMat);
        collar.rotation.x = Math.PI / 2;
        bodyGroup.add(collar);
      }

      // Cloud Layer (Earth)
      let cloudMesh: THREE.Mesh | undefined;
      if (spec.hasClouds) {
        const cloudGeo = new THREE.SphereGeometry(spec.radius * 1.028, 28, 20);
        const cloudMat = new THREE.MeshStandardMaterial({
          map: sharedCloudTex,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
          roughness: 0.9,
        });
        geometriesToDispose.push(cloudGeo);
        materialsToDispose.push(cloudMat);
        cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
        bodyGroup.add(cloudMesh);
      }

      // Planetary Rings (Saturn & Uranus)
      if (spec.hasRings && spec.ringInner && spec.ringOuter) {
        const ringGeo = new THREE.RingGeometry(spec.ringInner, spec.ringOuter, 72);
        const ringTex = createRingTexture(spec, maxAniso);
        texturesToDispose.push(ringTex);
        const ringMat = new THREE.MeshStandardMaterial({
          map: ringTex,
          transparent: true,
          side: THREE.DoubleSide,
          roughness: 0.65,
          metalness: 0.08,
          depthWrite: false,
        });
        geometriesToDispose.push(ringGeo);
        materialsToDispose.push(ringMat);
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        bodyGroup.add(ringMesh);
      }

      // Orbiting Moon / Galilean Satellite
      let moonPivot: THREE.Group | undefined;
      if (spec.hasMoon) {
        moonPivot = new THREE.Group();
        const moonGeo = new THREE.SphereGeometry(spec.radius * 0.24, 16, 12);
        const moonMat = new THREE.MeshStandardMaterial({
          color: spec.id === 'earth' ? '#CFD6E3' : '#E0C08B',
          roughness: 0.85,
          metalness: 0.05,
        });
        geometriesToDispose.push(moonGeo);
        materialsToDispose.push(moonMat);
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.position.set(spec.radius * 2.1, 0.1, 0);
        moonPivot.add(moonMesh);
        bodyGroup.add(moonPivot);
      }

      // Invisible simplified raycast proxy sphere on Layer 1
      const hitRadius = Math.max(spec.radius * 1.65, 1.35);
      const hitGeo = new THREE.SphereGeometry(hitRadius, 12, 10);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      geometriesToDispose.push(hitGeo);
      materialsToDispose.push(hitMat);
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.layers.set(1);
      hitMesh.userData = { bodySpec: spec };
      bodyGroup.add(hitMesh);
      clickableProxies.push(hitMesh);

      const initialAngle = idx === 0 ? 0 : idx * 0.85;
      pivot.rotation.y = initialAngle;
      runtimes.push({
        spec,
        pivot,
        bodyGroup,
        spinMesh,
        cloudMesh,
        moonPivot,
        orbitRing,
        angle: initialAngle,
      });
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 7. Raycasting & User-Overrides Camera Transition
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTime = 0;

    let cameraTransition: {
      targetBodyId: string;
      resetOverview: boolean;
      active: boolean;
    } | null = null;

    const onControlsStart = () => {
      // Never fight user OrbitControls drag
      cameraTransition = null;
      focusRequestRef.current = null;
    };
    controls.addEventListener('start', onControlsStart);

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const distMoved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (distMoved > 6) return; // Ignore orbit drags
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      if (hits.length > 0) {
        const bodySpec = hits[0].object.userData.bodySpec as CelestialBodySpec | undefined;
        if (bodySpec) {
          setActiveId(bodySpec.id);
          onSelectRef.current?.(bodySpec);
          cameraTransition = { targetBodyId: bodySpec.id, resetOverview: false, active: true };
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverTime < 60) return;
      lastHoverTime = now;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableProxies, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!mount) return;
      const w = Math.max(mount.clientWidth, 320);
      const h = Math.max(mount.clientHeight, 440);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    // 8. Animation Loop with Software-WebGL afterDraw Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    // Draw only while the scene is on screen and the tab is open
    let onScreen = true;
    let running = true;
    const visibility = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      resume();
    });
    visibility.observe(mount);
    document.addEventListener('visibilitychange', resume);

    function resume() {
      if (disposed || running || !onScreen || document.hidden) return;
      running = true;
      clock.getDelta();
      tick();
    }

    function tick() {
      if (disposed) return;
      if (!onScreen || document.hidden) {
        running = false;
        return;
      }
      const delta = Math.min(clock.getDelta(), 0.1);

      // Update orbit visibility without scene rebuild
      const orbitsVisible = showOrbitsRef.current;
      for (let i = 0; i < orbitLines.length; i++) {
        orbitLines[i].visible = orbitsVisible;
      }

      // Check focus requests coming from React buttons
      if (focusRequestRef.current) {
        cameraTransition = {
          targetBodyId: focusRequestRef.current.id,
          resetOverview: Boolean(focusRequestRef.current.resetOverview),
          active: true,
        };
        focusRequestRef.current = null;
      }

      // Advance orbital & axial rotation
      const simDelta = playingRef.current ? delta * speedRef.current : 0;
      for (let i = 0; i < runtimes.length; i++) {
        const rt = runtimes[i];
        if (simDelta > 0) {
          rt.angle += rt.spec.orbitSpeed * simDelta * 0.35;
          rt.pivot.rotation.y = rt.angle;
          rt.spinMesh.rotation.y += rt.spec.rotationSpeed * simDelta * 0.85;
          if (rt.cloudMesh) rt.cloudMesh.rotation.y += 0.3 * simDelta;
          if (rt.moonPivot) rt.moonPivot.rotation.y += 1.8 * simDelta;
        }
      }
      if (simDelta > 0) {
        asteroidBelt.rotation.y += 0.04 * simDelta;
      }

      // Smooth damped camera focus transition
      if (cameraTransition && cameraTransition.active) {
        if (cameraTransition.resetOverview) {
          _vec3A.set(0, 0, 0);
          _vec3B.set(0, 28, 58);
        } else {
          const targetRt = runtimes.find((r) => r.spec.id === cameraTransition?.targetBodyId);
          if (targetRt) {
            targetRt.bodyGroup.getWorldPosition(_vec3A);
            const dist = Math.max(targetRt.spec.radius * 4.4, 3.6);
            _vec3C.copy(_vec3A);
            if (_vec3C.lengthSq() < 0.001) {
              _vec3C.set(0, 0.35, 1);
            } else {
              _vec3C.normalize();
            }
            _vec3B.set(
              _vec3A.x + _vec3C.x * dist + dist * 0.45,
              _vec3A.y + dist * 0.55,
              _vec3A.z + _vec3C.z * dist + dist * 0.45
            );
          }
        }

        const dampLambda = 4.2;
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _vec3A.x, dampLambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _vec3A.y, dampLambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _vec3A.z, dampLambda, delta);

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _vec3B.x, dampLambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _vec3B.y, dampLambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _vec3B.z, dampLambda, delta);

        if (
          controls.target.distanceTo(_vec3A) < 0.12 &&
          camera.position.distanceTo(_vec3B) < 0.2
        ) {
          cameraTransition.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange', resume);
      controls.removeEventListener('start', onControlsStart);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      envTarget.dispose();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeBody = SOLAR_BODIES.find((b) => b.id === activeId) ?? SOLAR_BODIES[3];

  const handleSelectPlanet = (body: CelestialBodySpec) => {
    setActiveId(body.id);
    onSelectBody?.(body);
    focusRequestRef.current = { id: body.id };
  };

  const handleResetView = () => {
    setActiveId('sun');
    focusRequestRef.current = { id: 'sun', resetOverview: true };
  };

  return (
    <div className="theme-dark relative w-full h-[640px] lg:h-[660px] rounded-[2rem] overflow-hidden border border-line bg-bg">
      {/* Isolated WebGL mount container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Minimal Top-Left Selected Celestial Telemetry (No backdrop-blur over WebGL) */}
      <div className="pointer-events-auto absolute top-4 left-4 right-4 sm:top-6 sm:left-6 sm:right-auto sm:w-[340px] rounded-3xl bg-panel/90 p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-link">
              {activeBody.typeLabel}
            </p>
            <h2 className="text-2xl sm:text-3xl leading-tight font-semibold truncate">
              {activeBody.name}
            </h2>
          </div>
          <span
            className="hidden"
            style={{ backgroundColor: activeBody.baseColor }}
            aria-hidden="true"
          />
        </div>

        <p className="hidden sm:block text-base text-ink/85 leading-relaxed">{activeBody.fact}</p>

        <div className="grid grid-cols-2 gap-x-5 gap-y-3 text-xs">
          <div>
            <span className="text-mute block">მანძილი მზიდან</span>
            <span className="text-base font-semibold tabular-nums">{activeBody.distanceLabel}</span>
          </div>
          <div>
            <span className="text-mute block">დიამეტრი</span>
            <span className="text-base font-semibold tabular-nums">{activeBody.diameterLabel}</span>
          </div>
          <div>
            <span className="text-mute block">ორბიტული პერიოდი</span>
            <span className="text-base font-semibold tabular-nums">{activeBody.periodLabel}</span>
          </div>
          <div>
            <span className="text-mute block">ტემპერატურა</span>
            <span className="text-base font-semibold tabular-nums">{activeBody.temperatureLabel}</span>
          </div>
        </div>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion, No backdrop-filter) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center px-3 z-10">
        <button
          type="button"
          onClick={() => setDockExpanded((prev) => !prev)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-4 min-h-10 rounded-full bg-panel/90 text-xs font-medium text-mute hover:text-ink cursor-pointer transition-colors"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>პანელის დამალვა (H)</span>
            </>
          ) : (
            <>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>მართვის პანელი (H)</span>
            </>
          )}
        </button>

        {dockExpanded && (
          <div className="pointer-events-auto w-full max-w-[960px] rounded-3xl bg-panel/90 p-3.5 space-y-3">
            {/* Planet Selector Strip */}
            <div className="flex items-center gap-1.5 strip overflow-x-auto">
              {SOLAR_BODIES.map((body) => {
                const selected = body.id === activeId;
                return (
                  <button
                    key={body.id}
                    type="button"
                    onClick={() => handleSelectPlanet(body)}
                    className={cn(
                      'inline-flex items-center gap-1.5 h-11 px-4 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer',
                      selected
                        ? 'bg-brand border-brand text-white'
                        : 'bg-raise border-transparent text-ink hover:border-brand'
                    )}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: body.baseColor }}
                      aria-hidden="true"
                    />
                    <span>{body.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Playback & Camera Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="strip flex items-center gap-2 max-w-full overflow-x-auto">
                <button
                  type="button"
                  onClick={() => setPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-raise whitespace-nowrap shrink-0 text-sm font-semibold text-ink cursor-pointer"
                >
                  {playing ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                      <span>პაუზა</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                      <span>გაგრძელება</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowOrbits((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-raise whitespace-nowrap shrink-0 text-sm font-semibold text-mute hover:text-ink cursor-pointer"
                >
                  {showOrbits ? (
                    <Eye className="w-3.5 h-3.5 text-link" aria-hidden="true" />
                  ) : (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>ორბიტები</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex items-center gap-1.5 h-11 px-4 rounded-full bg-raise whitespace-nowrap shrink-0 text-sm font-semibold text-mute hover:text-ink cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>სრული ხედი</span>
                </button>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <label htmlFor="orbit-speed-slider" className="text-mute whitespace-nowrap">
                  სიჩქარე: <span className="text-ink font-semibold tabular-nums">{speedMultiplier.toFixed(1)}x</span>
                </label>
                <input
                  id="orbit-speed-slider"
                  type="range"
                  min="0.2"
                  max="4"
                  step="0.2"
                  value={speedMultiplier}
                  onChange={(e) => setSpeedMultiplier(Number(e.target.value))}
                  className="w-24 sm:w-32 accent-brand cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
