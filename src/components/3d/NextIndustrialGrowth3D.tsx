"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export type PixelResolutionMode = "retro" | "hd-pixel" | "voxel-crisp" | "animated-hd";

export interface NextIndustrialGrowth3DProps {
  /** Normalized scroll progress from 0.0 to 1.0 */
  progress: number;
  /** Active scene index (0, 1, 2, 3) */
  activeScene: number;
  /** Reduced motion preference */
  reducedMotion?: boolean;
  /** Render style mode (defaults to smooth stylized 3D "animated-hd") */
  pixelMode?: PixelResolutionMode;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Elastic ease-out for stylized animated modules popping & settling into place
 */
function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const p = clamp(x, 0, 1);
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
}

/**
 * Creates a smooth rounded-corner 3D box (centered at origin) for a soft stylized animated look
 */
function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius = 0.08,
  smoothness = 4
): THREE.BufferGeometry {
  const r = Math.min(radius, width * 0.45, depth * 0.45);
  const hw = width / 2;
  const hd = depth / 2;

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const bevel = Math.min(r * 0.45, height * 0.3);
  const extrudeDepth = Math.max(0.01, height - bevel * 2);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments: smoothness,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: smoothness * 2,
  });

  // Orient so height is along Y axis and geometry is centered at (0, 0, 0)
  geometry.rotateX(-Math.PI / 2);
  geometry.center();
  return geometry;
}

/**
 * Creates a high-resolution, smooth CanvasTexture for the 3D NEXT Corporate Card
 */
function createAnimatedCardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Smooth Corporate Navy-to-Sky Diagonal Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 640, 400);
  bgGrad.addColorStop(0, "#07183B");
  bgGrad.addColorStop(0.45, "#0C2D6B");
  bgGrad.addColorStop(0.78, "#0284C7");
  bgGrad.addColorStop(1, "#38BDF8");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 640, 400);

  // Soft decorative glowing orbs
  const orb1 = ctx.createRadialGradient(540, 70, 10, 540, 70, 210);
  orb1.addColorStop(0, "rgba(125, 211, 252, 0.48)");
  orb1.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, 640, 400);

  const orb2 = ctx.createRadialGradient(110, 350, 10, 110, 350, 200);
  orb2.addColorStop(0, "rgba(16, 185, 129, 0.28)");
  orb2.addColorStop(1, "rgba(16, 185, 129, 0)");
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, 640, 400);

  // Sleek inner border
  ctx.strokeStyle = "rgba(186, 230, 253, 0.45)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(14, 14, 612, 372, 24);
  ctx.stroke();

  // Metallic Gold EMV Chip (Rounded)
  const chipGrad = ctx.createLinearGradient(52, 132, 138, 200);
  chipGrad.addColorStop(0, "#FDE68A");
  chipGrad.addColorStop(0.5, "#F59E0B");
  chipGrad.addColorStop(1, "#D97706");
  ctx.fillStyle = chipGrad;
  ctx.beginPath();
  ctx.roundRect(52, 132, 86, 66, 12);
  ctx.fill();

  ctx.strokeStyle = "rgba(146, 64, 14, 0.55)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(95, 132);
  ctx.lineTo(95, 198);
  ctx.moveTo(52, 165);
  ctx.lineTo(138, 165);
  ctx.stroke();

  // Contactless Waves Icon
  ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(166, 165, 12 + i * 10, -Math.PI * 0.35, Math.PI * 0.35);
    ctx.stroke();
  }

  // Clean Corporate "NE>XT" Typography
  ctx.font = "900 72px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("NE", 220, 188);
  ctx.fillStyle = "#38BDF8";
  ctx.fillText("➔", 322, 186);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("XT", 392, 188);

  // Subtitle Badge
  ctx.font = "700 22px system-ui, -apple-system, 'Segoe UI', sans-serif";
  ctx.fillStyle = "#BAE6FD";
  ctx.fillText("CRÉDITO EMPRESAS", 54, 286);

  // Soft Masked Card Number Dots
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  for (let g = 0; g < 4; g++) {
    for (let d = 0; d < 4; d++) {
      ctx.beginPath();
      ctx.arc(60 + g * 88 + d * 15, 326, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Overlapping Modern Emblem (Bottom Right)
  ctx.fillStyle = "rgba(56, 189, 248, 0.92)";
  ctx.beginPath();
  ctx.arc(522, 314, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(16, 185, 129, 0.9)";
  ctx.beginPath();
  ctx.arc(558, 314, 30, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Builds a charming stylized 3D animated character (smooth rounded proportions, expressive eyes & soft shading)
 */
function buildAnimatedCharacter(options: {
  suitColor: number;
  shirtColor: number;
  tieColor?: number;
  hardhatColor?: number;
  hasGlasses?: boolean;
}): {
  root: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  headGroup: THREE.Group;
} {
  const root = new THREE.Group();
  const u = 0.092;

  const suitMat = new THREE.MeshStandardMaterial({
    color: options.suitColor,
    roughness: 0.42,
    metalness: 0.05,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf6c7a4,
    roughness: 0.48,
  });
  const blushMat = new THREE.MeshStandardMaterial({
    color: 0xf48fb1,
    roughness: 0.6,
    transparent: true,
    opacity: 0.55,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: options.shirtColor,
    roughness: 0.35,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x162032,
    roughness: 0.35,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    emissive: 0xffffff,
    emissiveIntensity: 0.25,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.4,
  });

  // Smooth Capsule Legs & Rounded Shoes
  const legGeo = new THREE.CapsuleGeometry(u * 0.62, u * 2.4, 8, 14);
  const shoeGeo = new THREE.SphereGeometry(u * 0.78, 14, 12);

  const leftLeg = new THREE.Mesh(legGeo, suitMat);
  leftLeg.position.set(-u * 0.82, u * 2.25, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.scale.set(0.95, 0.58, 1.35);
  leftShoe.position.set(-u * 0.82, u * 0.45, u * 0.25);
  leftShoe.castShadow = true;
  root.add(leftShoe);

  const rightLeg = new THREE.Mesh(legGeo, suitMat);
  rightLeg.position.set(u * 0.82, u * 2.25, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.scale.set(0.95, 0.58, 1.35);
  rightShoe.position.set(u * 0.82, u * 0.45, u * 0.25);
  rightShoe.castShadow = true;
  root.add(rightShoe);

  // Smooth Stylized Torso (Rounded Capsule Blazer)
  const torsoGeo = new THREE.CapsuleGeometry(u * 1.48, u * 2.2, 12, 20);
  const torso = new THREE.Mesh(torsoGeo, suitMat);
  torso.scale.set(1.08, 1.0, 0.76);
  torso.position.set(0, u * 6.0, 0);
  torso.castShadow = true;
  root.add(torso);

  // Neck
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(u * 0.55, u * 0.62, u * 0.9, 14),
    skinMat
  );
  neck.position.set(0, u * 8.45, 0);
  root.add(neck);

  // Shirt Collar / V-Front
  const shirt = new THREE.Mesh(
    new THREE.CylinderGeometry(u * 0.68, u * 0.42, u * 3.1, 14),
    shirtMat
  );
  shirt.scale.set(1.0, 1.0, 0.35);
  shirt.position.set(0, u * 6.55, u * 0.92);
  root.add(shirt);

  // Stylized Sky-Blue Tie for the Entrepreneur
  if (options.tieColor) {
    const tieMat = new THREE.MeshStandardMaterial({
      color: options.tieColor,
      emissive: options.tieColor,
      emissiveIntensity: 0.22,
      roughness: 0.25,
    });
    const tie = new THREE.Mesh(
      new THREE.CapsuleGeometry(u * 0.26, u * 2.1, 6, 12),
      tieMat
    );
    tie.scale.set(1.0, 1.0, 0.45);
    tie.position.set(0, u * 6.25, u * 1.12);
    root.add(tie);
  }

  // Expressive Stylized Head Group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, u * 10.35, 0);
  root.add(headGroup);

  const headSphere = new THREE.Mesh(
    new THREE.SphereGeometry(u * 1.85, 22, 18),
    skinMat
  );
  headSphere.scale.set(1.0, 1.04, 0.96);
  headSphere.castShadow = true;
  headGroup.add(headSphere);

  // Cute Rounded Ears
  const earGeo = new THREE.SphereGeometry(u * 0.42, 12, 10);
  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-u * 1.82, -u * 0.05, 0);
  headGroup.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(u * 1.82, -u * 0.05, 0);
  headGroup.add(rightEar);

  // Expressive Animated Eyes + Catchlights
  const eyeGeo = new THREE.SphereGeometry(u * 0.28, 12, 12);
  const glintGeo = new THREE.SphereGeometry(u * 0.1, 8, 8);

  const leftEye = new THREE.Mesh(eyeGeo, darkMat);
  leftEye.position.set(-u * 0.65, u * 0.18, u * 1.66);
  headGroup.add(leftEye);

  const leftGlint = new THREE.Mesh(glintGeo, whiteMat);
  leftGlint.position.set(-u * 0.56, u * 0.28, u * 1.86);
  headGroup.add(leftGlint);

  const rightEye = new THREE.Mesh(eyeGeo, darkMat);
  rightEye.position.set(u * 0.65, u * 0.18, u * 1.66);
  headGroup.add(rightEye);

  const rightGlint = new THREE.Mesh(glintGeo, whiteMat);
  rightGlint.position.set(u * 0.74, u * 0.28, u * 1.86);
  headGroup.add(rightGlint);

  // Soft Rosy Cheeks
  const cheekGeo = new THREE.SphereGeometry(u * 0.3, 10, 10);
  const leftCheek = new THREE.Mesh(cheekGeo, blushMat);
  leftCheek.scale.set(1.15, 0.65, 0.4);
  leftCheek.position.set(-u * 1.02, -u * 0.28, u * 1.54);
  headGroup.add(leftCheek);

  const rightCheek = new THREE.Mesh(cheekGeo, blushMat);
  rightCheek.scale.set(1.15, 0.65, 0.4);
  rightCheek.position.set(u * 1.02, -u * 0.28, u * 1.54);
  headGroup.add(rightCheek);

  // Friendly Smile (Curved Torus Arc)
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(u * 0.42, u * 0.075, 8, 16, Math.PI * 0.75),
    darkMat
  );
  smile.position.set(0, -u * 0.38, u * 1.68);
  smile.rotation.z = Math.PI * 1.125;
  headGroup.add(smile);

  // Stylish Rounded Executive Glasses
  if (options.hasGlasses) {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.22,
      roughness: 0.2,
      metalness: 0.35,
    });
    const rimGeo = new THREE.TorusGeometry(u * 0.48, u * 0.08, 10, 20);
    const leftRim = new THREE.Mesh(rimGeo, frameMat);
    leftRim.position.set(-u * 0.66, u * 0.18, u * 1.8);
    headGroup.add(leftRim);

    const rightRim = new THREE.Mesh(rimGeo, frameMat);
    rightRim.position.set(u * 0.66, u * 0.18, u * 1.8);
    headGroup.add(rightRim);

    const bridge = new THREE.Mesh(
      new THREE.CapsuleGeometry(u * 0.07, u * 0.34, 4, 8),
      frameMat
    );
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, u * 0.22, u * 1.82);
    headGroup.add(bridge);
  }

  // Stylized Hair or Curved Safety Hardhat
  if (options.hardhatColor) {
    const hatMat = new THREE.MeshStandardMaterial({
      color: options.hardhatColor,
      roughness: 0.22,
      metalness: 0.1,
    });
    const hatDome = new THREE.Mesh(
      new THREE.SphereGeometry(u * 2.02, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hatMat
    );
    hatDome.position.set(0, u * 0.35, 0);
    hatDome.castShadow = true;
    headGroup.add(hatDome);

    const hatBrim = new THREE.Mesh(
      new THREE.CylinderGeometry(u * 2.15, u * 2.2, u * 0.24, 24),
      hatMat
    );
    hatBrim.position.set(0, u * 0.45, u * 0.28);
    hatBrim.scale.set(1.0, 1.0, 1.12);
    headGroup.add(hatBrim);
  } else {
    // Soft Sculpted Animated Hair
    const hairCrown = new THREE.Mesh(
      new THREE.SphereGeometry(u * 1.98, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      darkMat
    );
    hairCrown.position.set(0, u * 0.25, -u * 0.12);
    hairCrown.castShadow = true;
    headGroup.add(hairCrown);

    const hairQuiff = new THREE.Mesh(
      new THREE.SphereGeometry(u * 1.15, 16, 14),
      darkMat
    );
    hairQuiff.scale.set(1.35, 0.72, 0.95);
    hairQuiff.position.set(u * 0.22, u * 1.72, u * 0.55);
    headGroup.add(hairQuiff);
  }

  // Smooth Capsule Arms & Rounded Hands
  const armGeo = new THREE.CapsuleGeometry(u * 0.48, u * 2.25, 8, 14);
  const handGeo = new THREE.SphereGeometry(u * 0.52, 12, 12);

  const leftArm = new THREE.Group();
  leftArm.position.set(-u * 2.05, u * 7.65, 0);
  const leftArmMesh = new THREE.Mesh(armGeo, suitMat);
  leftArmMesh.position.set(0, -u * 1.45, 0);
  leftArmMesh.castShadow = true;
  leftArm.add(leftArmMesh);
  const leftHand = new THREE.Mesh(handGeo, skinMat);
  leftHand.position.set(0, -u * 3.05, 0);
  leftArm.add(leftHand);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(u * 2.05, u * 7.65, 0);
  const rightArmMesh = new THREE.Mesh(armGeo, suitMat);
  rightArmMesh.position.set(0, -u * 1.45, 0);
  rightArmMesh.castShadow = true;
  rightArm.add(rightArmMesh);
  const rightHand = new THREE.Mesh(handGeo, skinMat);
  rightHand.position.set(0, -u * 3.05, 0);
  rightArm.add(rightHand);
  root.add(rightArm);

  return { root, rightArm, leftArm, headGroup };
}

/**
 * Helper to create a soft stylized animated tree (smooth cylinder trunk + puffy cloud foliage)
 */
function createStylizedTree(
  trunkMat: THREE.Material,
  leafMat1: THREE.Material,
  leafMat2: THREE.Material
): THREE.Group {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.14, 0.62, 12),
    trunkMat
  );
  trunk.position.y = 0.31;
  trunk.castShadow = true;
  tree.add(trunk);

  const puff1 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), leafMat1);
  puff1.position.set(0, 0.85, 0);
  puff1.castShadow = true;
  tree.add(puff1);

  const puff2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), leafMat2);
  puff2.position.set(0.22, 0.96, 0.14);
  puff2.castShadow = true;
  tree.add(puff2);

  const puff3 = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 14), leafMat2);
  puff3.position.set(-0.2, 0.92, -0.12);
  puff3.castShadow = true;
  tree.add(puff3);

  const puffTop = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), leafMat1);
  puffTop.position.set(0, 1.24, 0);
  puffTop.castShadow = true;
  tree.add(puffTop);

  return tree;
}

export default function NextIndustrialGrowth3D({
  progress,
  activeScene,
  reducedMotion = false,
}: NextIndustrialGrowth3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  const progressRef = useRef<number>(progress);
  progressRef.current = progress;

  const reducedMotionRef = useRef<boolean>(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobileViewport = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true, // Smooth HD anti-aliased edges for animated look
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.75 : 2)
      );
      renderer.setSize(
        Math.max(1, container.clientWidth),
        Math.max(1, container.clientHeight)
      );
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Soft studio shadows
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
    } catch {
      setWebglSupported(false);
      return;
    }

    container.innerHTML = "";
    renderer.domElement.style.imageRendering = "auto";
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    // ========================================================================
    // 1. TRUE ORTHOGRAPHIC ISOMETRIC CAMERA & STUDIO SCENE
    // ========================================================================
    const scene = new THREE.Scene();

    const aspect = container.clientWidth / Math.max(1, container.clientHeight);
    const frustumSize = 11.5;
    const camera = new THREE.OrthographicCamera(
      (-frustumSize * aspect) / 2,
      (frustumSize * aspect) / 2,
      frustumSize / 2,
      -frustumSize / 2,
      -30,
      60
    );
    camera.position.set(14, 11.5, 14);
    camera.lookAt(0, 1.4, 0);

    // Soft Animated Studio Lighting (Warm key + Sky hemisphere + Cool rim)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xbae6fd, 1.45);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffcf5, 1.95);
    dirLight.position.set(10, 18, 9);
    dirLight.castShadow = true;
    const shadowRes = isMobileViewport ? 1024 : 2048;
    dirLight.shadow.mapSize.width = shadowRes;
    dirLight.shadow.mapSize.height = shadowRes;
    dirLight.shadow.radius = isMobileViewport ? 2.5 : 3.5;
    const d = 10.5;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.05);
    rimLight.position.set(-12, 10, -10);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.55);
    fillLight.position.set(-8, 6, 12);
    scene.add(fillLight);

    const cardPointLight = new THREE.PointLight(0x38bdf8, 0, 14);
    scene.add(cardPointLight);

    // ========================================================================
    // 2. SMOOTH STYLIZED ANIMATED MATERIALS
    // ========================================================================
    const materials: THREE.Material[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const mat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };
    const geo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };

    const matWhite = mat(
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.36, metalness: 0.04 })
    );
    const matIce = mat(
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.42 })
    );
    const matSkyLight = mat(
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.28, metalness: 0.08 })
    );
    const matSky = mat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.22,
        roughness: 0.22,
        metalness: 0.12,
      })
    );
    const matGlass = mat(
      new THREE.MeshStandardMaterial({
        color: 0x7dd3fc,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.28,
        roughness: 0.12,
        metalness: 0.35,
      })
    );
    const matRoyal = mat(
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.1 })
    );
    const matNavy = mat(
      new THREE.MeshStandardMaterial({ color: 0x0f243c, roughness: 0.34, metalness: 0.12 })
    );
    const matSlate = mat(
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.15 })
    );
    const matRoad = mat(
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.58 })
    );
    const matEmerald = mat(
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.24,
        roughness: 0.28,
        metalness: 0.1,
      })
    );
    const matGold = mat(
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.28,
        roughness: 0.22,
        metalness: 0.45,
      })
    );
    const matLeaf1 = mat(
      new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.52 })
    );
    const matLeaf2 = mat(
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.52 })
    );
    const matTrunk = mat(
      new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.68 })
    );
    const matRim = mat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.4 })
    );
    const matHeadlight = mat(
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xfacc15,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      })
    );

    // ========================================================================
    // 3. LAYERED ROUNDED DIORAMA ISLAND BASE
    // ========================================================================
    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Bottom Navy Bedrock Slab (Rounded)
    const bedrock = new THREE.Mesh(
      geo(createRoundedBoxGeometry(12.4, 0.48, 10.4, 0.55, 5)),
      matNavy
    );
    bedrock.position.set(0, -0.68, 0);
    worldGroup.add(bedrock);

    // Middle Glowing Sky-Blue Circuit Rim (Rounded)
    const circuitSlab = new THREE.Mesh(
      geo(createRoundedBoxGeometry(12.1, 0.24, 10.1, 0.5, 5)),
      matSky
    );
    circuitSlab.position.set(0, -0.35, 0);
    worldGroup.add(circuitSlab);

    // Top White & Ice Platform (Rounded)
    const topSlab = new THREE.Mesh(
      geo(createRoundedBoxGeometry(11.8, 0.28, 9.8, 0.45, 5)),
      matWhite
    );
    topSlab.position.set(0, -0.13, 0);
    topSlab.receiveShadow = true;
    worldGroup.add(topSlab);

    // Logistics Road along the Front Edge (+ Soft Rounded Lane Markings)
    const roadMesh = new THREE.Mesh(
      geo(createRoundedBoxGeometry(11.4, 0.05, 1.5, 0.22, 4)),
      matRoad
    );
    roadMesh.position.set(0, 0.02, 3.6);
    roadMesh.receiveShadow = true;
    worldGroup.add(roadMesh);

    const dashGeo = geo(createRoundedBoxGeometry(0.55, 0.06, 0.12, 0.04, 3));
    for (let i = -5; i <= 5; i++) {
      const dash = new THREE.Mesh(dashGeo, matWhite);
      dash.position.set(i * 1.0, 0.03, 3.6);
      worldGroup.add(dash);
    }

    // Soft Rounded Floor Tiles on Factory Plaza
    const tileGeo = geo(createRoundedBoxGeometry(0.92, 0.03, 0.92, 0.12, 3));
    for (let gx = -5; gx <= 5; gx++) {
      for (let gz = -4; gz <= 2; gz++) {
        if ((gx + gz) % 2 === 0) {
          const tile = new THREE.Mesh(tileGeo, matIce);
          tile.position.set(gx * 1.0, 0.015, gz * 1.0);
          tile.receiveShadow = true;
          worldGroup.add(tile);
        }
      }
    }

    // 4 Stylized Animated Trees framing the Isometric Plaza
    const stylizedTrees: THREE.Group[] = [];
    const treeCoords: [number, number][] = [
      [-5.05, 2.3],
      [-5.05, -3.75],
      [5.05, 2.3],
      [5.05, -3.75],
    ];
    treeCoords.forEach(([tx, tz]) => {
      const t = createStylizedTree(matTrunk, matLeaf1, matLeaf2);
      t.position.set(tx, 0, tz);
      worldGroup.add(t);
      stylizedTrees.push(t);
    });

    // ========================================================================
    // 4. SCENE 1 (0% – 25%): INITIAL SMALL MANUFACTURING WORKSHOP
    // ========================================================================
    const s1Group = new THREE.Group();
    s1Group.position.set(-2.3, 0, -0.8);
    worldGroup.add(s1Group);

    // Smooth Rounded Cutaway Walls
    const s1BackWall = new THREE.Mesh(
      geo(createRoundedBoxGeometry(3.6, 2.2, 0.3, 0.08, 4)),
      matWhite
    );
    s1BackWall.position.set(0, 1.1, -1.5);
    s1BackWall.castShadow = true;
    s1BackWall.receiveShadow = true;
    s1Group.add(s1BackWall);

    const s1SideWall = new THREE.Mesh(
      geo(createRoundedBoxGeometry(0.3, 2.2, 3.0, 0.08, 4)),
      matWhite
    );
    s1SideWall.position.set(-1.65, 1.1, -0.15);
    s1SideWall.castShadow = true;
    s1SideWall.receiveShadow = true;
    s1Group.add(s1SideWall);

    // Smooth Roof Cornice
    const s1RoofRim = new THREE.Mesh(
      geo(createRoundedBoxGeometry(3.75, 0.34, 0.44, 0.1, 4)),
      matNavy
    );
    s1RoofRim.position.set(0, 2.24, -1.48);
    s1RoofRim.castShadow = true;
    s1Group.add(s1RoofRim);

    const s1SideRim = new THREE.Mesh(
      geo(createRoundedBoxGeometry(0.44, 0.34, 3.12, 0.1, 4)),
      matNavy
    );
    s1SideRim.position.set(-1.65, 2.24, -0.15);
    s1SideRim.castShadow = true;
    s1Group.add(s1SideRim);

    // Smooth Glowing Glass Windows on Initial Workshop Wall
    const winGeo = geo(createRoundedBoxGeometry(0.68, 0.68, 0.36, 0.1, 4));
    for (let w = 0; w < 3; w++) {
      const win = new THREE.Mesh(winGeo, matGlass);
      win.position.set(-0.95 + w * 0.95, 1.4, -1.5);
      s1Group.add(win);
    }

    // Stylized CNC Machine #1 + Smooth Rotating Gear
    const cncBody = new THREE.Mesh(
      geo(createRoundedBoxGeometry(0.96, 1.25, 0.96, 0.14, 4)),
      matSlate
    );
    cncBody.position.set(-0.9, 0.625, -0.45);
    cncBody.castShadow = true;
    s1Group.add(cncBody);

    const cncHeader = new THREE.Mesh(
      geo(createRoundedBoxGeometry(1.04, 0.26, 1.04, 0.1, 4)),
      matRoyal
    );
    cncHeader.position.set(-0.9, 1.32, -0.45);
    cncHeader.castShadow = true;
    s1Group.add(cncHeader);

    // Stylized Smooth Gear attached to CNC Machine
    const animGear = new THREE.Group();
    animGear.position.set(-0.9, 0.75, 0.08);
    const gearCore = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 20)),
      matGold
    );
    gearCore.rotation.x = Math.PI / 2;
    animGear.add(gearCore);

    const gearHub = new THREE.Mesh(
      geo(new THREE.CylinderGeometry(0.09, 0.09, 0.15, 16)),
      matNavy
    );
    gearHub.rotation.x = Math.PI / 2;
    animGear.add(gearHub);

    const toothGeo = geo(createRoundedBoxGeometry(0.11, 0.14, 0.11, 0.03, 2));
    for (let t = 0; t < 6; t++) {
      const a = (t / 6) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, matGold);
      tooth.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0);
      tooth.rotation.z = a;
      animGear.add(tooth);
    }
    s1Group.add(animGear);

    // Initial Smooth Conveyor Belt
    const s1Belt = new THREE.Mesh(
      geo(createRoundedBoxGeometry(2.1, 0.4, 0.68, 0.12, 4)),
      matNavy
    );
    s1Belt.position.set(0.55, 0.2, -0.45);
    s1Belt.castShadow = true;
    s1Group.add(s1Belt);

    // Rounded Product Packages on Initial Belt
    const prodBoxGeo = geo(createRoundedBoxGeometry(0.38, 0.38, 0.38, 0.08, 4));
    const s1Boxes: THREE.Mesh[] = [];
    for (let i = 0; i < 2; i++) {
      const b = new THREE.Mesh(prodBoxGeo, matSkyLight);
      b.position.set(0.0 + i * 0.85, 0.59, -0.45);
      b.castShadow = true;
      s1Group.add(b);
      s1Boxes.push(b);
    }

    // THE STYLIZED ANIMATED ENTREPRENEUR PROTAGONIST (Consistent across all 4 scenes!)
    const entrepreneur = buildAnimatedCharacter({
      suitColor: 0x0f243c,
      shirtColor: 0xffffff,
      tieColor: 0x38bdf8,
      hasGlasses: true,
    });
    entrepreneur.root.position.set(-1.3, 0.02, 1.35);
    entrepreneur.root.rotation.y = Math.PI * 0.2;
    worldGroup.add(entrepreneur.root);

    // ========================================================================
    // 5. SCENE 2 (25% – 50%): HD 3D NEXT CARD & SMOOTH ORBITING COINS
    // ========================================================================
    const s2CardGroup = new THREE.Group();
    worldGroup.add(s2CardGroup);

    const cardTexture = createAnimatedCardTexture();
    const cardTopMat = mat(
      new THREE.MeshStandardMaterial({
        map: cardTexture,
        roughness: 0.22,
        metalness: 0.18,
      })
    );
    const cardEdgeMat = mat(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 0.3,
        roughness: 0.2,
        metalness: 0.35,
      })
    );

    const cardMaterials = [
      cardEdgeMat,
      cardEdgeMat,
      cardTopMat,
      cardTopMat,
      cardEdgeMat,
      cardEdgeMat,
    ];
    const nextCardMesh = new THREE.Mesh(
      geo(new THREE.BoxGeometry(3.5, 0.14, 2.2)),
      cardMaterials
    );
    nextCardMesh.castShadow = true;
    s2CardGroup.add(nextCardMesh);

    // Smooth Metallic Coins orbiting the NEXT Card
    const animCoins: THREE.Mesh[] = [];
    const coinGeo = geo(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 22));
    coinGeo.rotateX(Math.PI / 2);
    for (let c = 0; c < 8; c++) {
      const coin = new THREE.Mesh(
        coinGeo,
        c % 2 === 0 ? matGold : matEmerald
      );
      coin.castShadow = true;
      s2CardGroup.add(coin);
      animCoins.push(coin);
    }

    // Soft Glowing Energy Pad on the Floor beneath the Card
    const energyPad = new THREE.Mesh(
      geo(createRoundedBoxGeometry(3.8, 0.05, 2.6, 0.45, 5)),
      matSky
    );
    energyPad.position.set(-0.5, 0.03, -0.5);
    worldGroup.add(energyPad);

    // ========================================================================
    // 6. SCENE 3 (50% – 75%): SMOOTH STYLIZED FACTORY EXPANSION
    // ========================================================================
    const s3Group = new THREE.Group();
    worldGroup.add(s3Group);

    const s3Modules: {
      obj: THREE.Object3D;
      targetY: number;
      startP: number;
      endP: number;
    }[] = [];

    // Module A: Middle Production Hall Back Wall & Skylight Roof
    const hall2Wall = new THREE.Mesh(
      geo(createRoundedBoxGeometry(4.6, 2.6, 0.3, 0.08, 4)),
      matWhite
    );
    hall2Wall.position.set(1.8, 1.3, -2.3);
    hall2Wall.castShadow = true;
    hall2Wall.receiveShadow = true;
    s3Group.add(hall2Wall);
    s3Modules.push({ obj: hall2Wall, targetY: 1.3, startP: 0.44, endP: 0.56 });

    const hall2Cornice = new THREE.Mesh(
      geo(createRoundedBoxGeometry(4.75, 0.36, 0.44, 0.1, 4)),
      matRoyal
    );
    hall2Cornice.position.set(1.8, 2.65, -2.28);
    hall2Cornice.castShadow = true;
    s3Group.add(hall2Cornice);
    s3Modules.push({
      obj: hall2Cornice,
      targetY: 2.65,
      startP: 0.47,
      endP: 0.58,
    });

    // Module B: Extended Long Smooth Conveyor Line
    const longBelt = new THREE.Mesh(
      geo(createRoundedBoxGeometry(4.8, 0.4, 0.72, 0.12, 4)),
      matNavy
    );
    longBelt.position.set(1.6, 0.2, -0.45);
    longBelt.castShadow = true;
    s3Group.add(longBelt);
    s3Modules.push({ obj: longBelt, targetY: 0.2, startP: 0.48, endP: 0.58 });

    // Module C: 3 Smooth Articulated Robotic Assembly Arms
    const robotArms: THREE.Group[] = [];
    for (let r = 0; r < 3; r++) {
      const rGroup = new THREE.Group();
      rGroup.position.set(0.45 + r * 1.4, 0, -1.45);

      const baseCyl = new THREE.Mesh(
        geo(new THREE.CylinderGeometry(0.28, 0.34, 0.52, 18)),
        matSlate
      );
      baseCyl.position.y = 0.26;
      baseCyl.castShadow = true;
      rGroup.add(baseCyl);

      const pivot = new THREE.Group();
      pivot.position.y = 0.52;

      const jointSphere = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.2, 14, 14)),
        matRoyal
      );
      pivot.add(jointSphere);

      const mast = new THREE.Mesh(
        geo(new THREE.CapsuleGeometry(0.12, 0.75, 8, 14)),
        matSky
      );
      mast.position.y = 0.46;
      mast.castShadow = true;
      pivot.add(mast);

      const elbow = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.16, 14, 14)),
        matNavy
      );
      elbow.position.y = 0.88;
      pivot.add(elbow);

      const boom = new THREE.Mesh(
        geo(new THREE.CapsuleGeometry(0.1, 0.62, 8, 14)),
        matGold
      );
      boom.rotation.x = Math.PI / 2;
      boom.position.set(0, 0.88, 0.34);
      boom.castShadow = true;
      pivot.add(boom);

      const gripperTip = new THREE.Mesh(
        geo(new THREE.SphereGeometry(0.12, 12, 12)),
        matEmerald
      );
      gripperTip.position.set(0, 0.84, 0.72);
      pivot.add(gripperTip);

      rGroup.add(pivot);
      s3Group.add(rGroup);
      robotArms.push(pivot);
      s3Modules.push({
        obj: rGroup,
        targetY: 0,
        startP: 0.5 + r * 0.04,
        endP: 0.62 + r * 0.04,
      });
    }

    // Module D: Moving Rounded Packages on Extended Belt
    const s3Boxes: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const box = new THREE.Mesh(
        prodBoxGeo,
        i % 2 === 0 ? matSky : matEmerald
      );
      box.position.set(-0.2 + i * 1.1, 0.59, -0.45);
      box.castShadow = true;
      s3Group.add(box);
      s3Boxes.push(box);
    }

    // Module E: High-Bay Stylized Warehouse Racks (Right Wing)
    const warehouseGroup = new THREE.Group();
    warehouseGroup.position.set(3.8, 0, 1.0);
    const shelfGeo = geo(createRoundedBoxGeometry(1.9, 0.1, 0.96, 0.05, 3));
    const crateGeo = geo(createRoundedBoxGeometry(0.6, 0.46, 0.6, 0.09, 4));
    for (let lvl = 0; lvl < 3; lvl++) {
      const rackShelf = new THREE.Mesh(shelfGeo, matSlate);
      rackShelf.position.y = 0.45 + lvl * 0.68;
      rackShelf.castShadow = true;
      warehouseGroup.add(rackShelf);

      for (let c = 0; c < 2; c++) {
        const crate = new THREE.Mesh(
          crateGeo,
          lvl === 2 ? matEmerald : lvl === 1 ? matSkyLight : matGold
        );
        crate.position.set(-0.45 + c * 0.9, 0.73 + lvl * 0.68, 0);
        crate.castShadow = true;
        warehouseGroup.add(crate);
      }
    }
    s3Group.add(warehouseGroup);
    s3Modules.push({
      obj: warehouseGroup,
      targetY: 0,
      startP: 0.56,
      endP: 0.68,
    });

    // Module F: 3 Stylized Animated Operators in Sky-Blue Hardhats
    const operators: ReturnType<typeof buildAnimatedCharacter>[] = [];
    const opPositions: [number, number, number][] = [
      [0.4, 0.45, Math.PI],
      [1.85, 0.45, Math.PI * 0.9],
      [2.6, 1.5, -Math.PI * 0.35],
    ];
    opPositions.forEach(([ox, oz, rot], idx) => {
      const op = buildAnimatedCharacter({
        suitColor: 0x1e293b,
        shirtColor: 0x38bdf8,
        hardhatColor: 0x38bdf8,
      });
      op.root.position.set(ox, 0.02, oz);
      op.root.rotation.y = rot;
      s3Group.add(op.root);
      operators.push(op);
      s3Modules.push({
        obj: op.root,
        targetY: 0.02,
        startP: 0.58 + idx * 0.03,
        endP: 0.7 + idx * 0.03,
      });
    });

    // ========================================================================
    // 7. SCENE 4 (75% – 100%): CONSOLIDATED SMART INDUSTRY & TOWER
    // ========================================================================
    const s4Group = new THREE.Group();
    worldGroup.add(s4Group);

    const s4Modules: {
      obj: THREE.Object3D;
      targetY: number;
      startP: number;
      endP: number;
    }[] = [];

    // Consolidated Modern Corporate Tower (Rear-Left, cleanly behind Workshop Wall)
    const towerGroup = new THREE.Group();
    towerGroup.position.set(-2.6, 0, -3.55);

    const towerBody = new THREE.Mesh(
      geo(createRoundedBoxGeometry(3.0, 4.8, 1.75, 0.24, 5)),
      matNavy
    );
    towerBody.position.y = 2.4;
    towerBody.castShadow = true;
    towerBody.receiveShadow = true;
    towerGroup.add(towerBody);

    // Smooth Glowing Glass Windows on Corporate Tower
    const towerWinGeo = geo(createRoundedBoxGeometry(0.62, 0.5, 0.12, 0.08, 3));
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        const winBlock = new THREE.Mesh(
          towerWinGeo,
          (row + col) % 2 === 0 ? matGlass : matSkyLight
        );
        winBlock.position.set(-0.8 + col * 0.8, 0.85 + row * 0.82, 0.88);
        towerGroup.add(winBlock);
      }
    }

    // Rooftop Crown on Tower
    const towerCrown = new THREE.Mesh(
      geo(createRoundedBoxGeometry(3.15, 0.34, 1.9, 0.24, 5)),
      matSky
    );
    towerCrown.position.y = 4.95;
    towerCrown.castShadow = true;
    towerGroup.add(towerCrown);

    s4Group.add(towerGroup);
    s4Modules.push({ obj: towerGroup, targetY: 0, startP: 0.72, endP: 0.86 });

    // Executive Command Sky-Balcony (Rounded)
    const commandPlatform = new THREE.Group();
    commandPlatform.position.set(-1.3, 0, 1.55);
    const podBase = new THREE.Mesh(
      geo(createRoundedBoxGeometry(2.15, 0.55, 1.4, 0.28, 5)),
      matWhite
    );
    podBase.position.y = 0.275;
    podBase.castShadow = true;
    commandPlatform.add(podBase);

    const podRim = new THREE.Mesh(
      geo(createRoundedBoxGeometry(2.22, 0.12, 1.46, 0.28, 5)),
      matSky
    );
    podRim.position.y = 0.58;
    commandPlatform.add(podRim);

    s4Group.add(commandPlatform);
    s4Modules.push({
      obj: commandPlatform,
      targetY: 0,
      startP: 0.74,
      endP: 0.86,
    });

    // Stylized Animated Logistics Delivery Truck on the Front Road
    const animTruck = new THREE.Group();
    animTruck.position.set(1.5, 0.04, 3.55);

    const trailerBox = new THREE.Mesh(
      geo(createRoundedBoxGeometry(2.25, 1.06, 0.94, 0.16, 4)),
      matWhite
    );
    trailerBox.position.set(0, 0.68, 0);
    trailerBox.castShadow = true;
    animTruck.add(trailerBox);

    const trailerBand = new THREE.Mesh(
      geo(createRoundedBoxGeometry(2.29, 0.22, 0.97, 0.08, 3)),
      matSky
    );
    trailerBand.position.set(0, 0.74, 0);
    animTruck.add(trailerBand);

    const truckCab = new THREE.Mesh(
      geo(createRoundedBoxGeometry(0.88, 0.86, 0.9, 0.16, 4)),
      matNavy
    );
    truckCab.position.set(-1.58, 0.58, 0);
    truckCab.castShadow = true;
    animTruck.add(truckCab);

    const truckWindshield = new THREE.Mesh(
      geo(createRoundedBoxGeometry(0.12, 0.36, 0.74, 0.06, 3)),
      matGlass
    );
    truckWindshield.position.set(-2.0, 0.7, 0);
    animTruck.add(truckWindshield);

    // Warm Glowing Headlights
    const lightGeo = geo(new THREE.SphereGeometry(0.08, 10, 10));
    [-0.28, 0.28].forEach((lz) => {
      const hl = new THREE.Mesh(lightGeo, matHeadlight);
      hl.position.set(-2.02, 0.36, lz);
      animTruck.add(hl);
    });

    // 6 Smooth Cylindrical Wheels with Rims
    const wheelGeo = geo(new THREE.CylinderGeometry(0.2, 0.2, 0.98, 20));
    wheelGeo.rotateX(Math.PI / 2);
    const hubGeo = geo(new THREE.CylinderGeometry(0.09, 0.09, 1.01, 14));
    hubGeo.rotateX(Math.PI / 2);
    [-1.55, -0.55, 0.65].forEach((wx) => {
      const wheel = new THREE.Mesh(wheelGeo, matRoad);
      wheel.position.set(wx, 0.2, 0);
      wheel.castShadow = true;
      animTruck.add(wheel);

      const hub = new THREE.Mesh(hubGeo, matRim);
      hub.position.set(wx, 0.2, 0);
      animTruck.add(hub);
    });

    s4Group.add(animTruck);

    // 4 Ascending Smooth Financial Growth Bars (Rear-Right)
    const growthBars: THREE.Mesh[] = [];
    for (let b = 0; b < 4; b++) {
      const bh = 1.1 + b * 0.85;
      const bar = new THREE.Mesh(
        geo(createRoundedBoxGeometry(0.55, bh, 0.55, 0.12, 4)),
        b === 3 ? matEmerald : b === 2 ? matSky : matRoyal
      );
      bar.position.set(3.1 + b * 0.72, bh / 2, -2.5);
      bar.castShadow = true;
      s4Group.add(bar);
      growthBars.push(bar);
    }

    // ========================================================================
    // 8. RESIZE & VISIBILITY HANDLERS
    // ========================================================================
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          isVisible = e.isIntersecting;
        });
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const updateSizes = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      const asp = w / h;

      // Ensure the full isometric island fits horizontally and vertically on any mobile/desktop viewport
      const baseFrustum = w < 640 ? 11.4 : w < 1024 ? 11.6 : 11.2;
      const minHorizontalSpan = w < 640 ? 15.2 : 14.4;
      const fSize = Math.max(baseFrustum, minHorizontalSpan / Math.max(0.65, asp));

      camera.left = (-fSize * asp) / 2;
      camera.right = (fSize * asp) / 2;
      camera.top = fSize / 2;
      camera.bottom = -fSize / 2;
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 2)
      );
      renderer.setSize(w, h);
    };

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => updateSizes())
        : null;
    if (ro) ro.observe(container);

    window.addEventListener("resize", updateSizes);
    window.addEventListener("orientationchange", updateSizes);
    updateSizes();

    // ========================================================================
    // 9. FLUID ANIMATED SCROLL-CONTROLLED RENDER LOOP
    // ========================================================================
    let rafId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();
      const p = clamp(progressRef.current, 0, 1);
      const isReduced = reducedMotionRef.current;

      const s2Enter = smoothstep(0.18, 0.34, p);
      const s2Exit = smoothstep(0.52, 0.66, p);
      const s3Progress = smoothstep(0.44, 0.74, p);
      const s4Progress = smoothstep(0.7, 0.94, p);

      // 1. Subtle Orthographic Camera Pan & Zoom across the 4 stages
      const targetZoom = lerp(1.18, 0.96, smoothstep(0.2, 0.88, p));
      camera.zoom = targetZoom;
      const panX = lerp(-1.2, 0.35, smoothstep(0.22, 0.82, p));
      const panY = lerp(1.0, 1.55, smoothstep(0.35, 0.9, p));
      const azimuth = lerp(0.76, 0.84, p);
      camera.position.set(
        Math.cos(azimuth) * 18,
        14.2,
        Math.sin(azimuth) * 18
      );
      camera.lookAt(panX, panY, 0);
      camera.updateProjectionMatrix();

      // Gentle organic breeze on stylized trees
      if (!isReduced) {
        stylizedTrees.forEach((tree, idx) => {
          tree.rotation.z = Math.sin(elapsed * 1.4 + idx * 1.3) * 0.035;
          tree.rotation.x = Math.cos(elapsed * 1.1 + idx) * 0.02;
        });
      }

      // 2. Scene 1 Smooth Gear & Conveyor Packages
      animGear.rotation.z = -p * Math.PI * 16 - (isReduced ? 0 : elapsed * 0.6);
      s1Boxes.forEach((box, idx) => {
        const travel = ((p * 5 + idx * 0.5) % 1) * 1.5;
        box.position.x = -0.2 + travel;
      });

      // 3. Scene 2: HD 3D NEXT Card & Smooth Orbiting Coins
      s2CardGroup.visible = s2Enter > 0.01;
      const smoothBob = isReduced ? 0 : Math.sin(elapsed * 2.4) * 0.14;
      const cardX = lerp(-0.5, -2.6, s4Progress);
      const cardY =
        lerp(6.8, 3.3, easeOutBack(s2Enter)) + s4Progress * 2.85 + smoothBob;
      const cardZ = lerp(-0.4, -3.55, s4Progress);
      nextCardMesh.position.set(cardX, cardY, cardZ);
      nextCardMesh.rotation.set(
        lerp(0.45, 0.25, s2Enter),
        lerp(-0.35, 0.15, p) + (isReduced ? 0 : Math.sin(elapsed * 1.2) * 0.06),
        lerp(-0.15, -0.05, s2Enter)
      );
      const cScale = lerp(0.01, 1, s2Enter) * lerp(1, 0.76, s4Progress);
      nextCardMesh.scale.setScalar(Math.max(0.001, cScale));

      const coinVis = clamp(s2Enter * (1 - s2Exit * 0.8), 0, 1);
      animCoins.forEach((coin, i) => {
        const angle =
          (i / animCoins.length) * Math.PI * 2 +
          p * Math.PI * 10 +
          (isReduced ? 0 : elapsed * 0.65);
        const radius = 2.15;
        coin.position.set(
          cardX + Math.cos(angle) * radius,
          cardY + Math.sin(angle * 2) * 0.35,
          cardZ + Math.sin(angle) * radius * 0.75
        );
        coin.rotation.y = angle * 1.5;
        coin.scale.setScalar(Math.max(0.001, coinVis));
      });

      energyPad.visible = s2Enter > 0.02 && s2Exit < 0.98;
      energyPad.scale.setScalar(
        Math.max(0.001, s2Enter * (1 - s2Exit * 0.9))
      );
      cardPointLight.position.set(cardX, cardY - 0.6, cardZ);
      cardPointLight.intensity = s2Enter * (1 - s2Exit * 0.5) * 4.5;

      // 4. Scene 3: Smooth Modules Popping & Settling into Place
      s3Group.visible = p > 0.42;
      s3Modules.forEach((m) => {
        const localT = smoothstep(m.startP, m.endP, p);
        const eased = easeOutBack(localT);
        m.obj.visible = localT > 0.01;
        m.obj.scale.setScalar(Math.max(0.001, localT));
        m.obj.position.y = m.targetY + (1 - eased) * 2.8;
      });

      s3Boxes.forEach((box, idx) => {
        box.visible = s3Progress > 0.25;
        const travel = ((p * 7 + idx * 0.25) % 1) * 4.1;
        box.position.x = -0.4 + travel;
      });

      robotArms.forEach((arm, idx) => {
        // Fluid robotic motion
        arm.rotation.y =
          Math.sin(p * Math.PI * 10 + idx * 1.5 + (isReduced ? 0 : elapsed * 1.1)) *
          0.72;
      });

      // Subtle animated breathing/nodding on operators
      if (!isReduced) {
        operators.forEach((op, idx) => {
          op.headGroup.rotation.y = Math.sin(elapsed * 1.6 + idx * 2) * 0.16;
          op.rightArm.rotation.x = Math.sin(elapsed * 2.2 + idx) * 0.15 - 0.15;
        });
      }

      // 5. Scene 4: Consolidated Tower, Command Pod, Truck & Growth Bars
      s4Group.visible = p > 0.68;
      s4Modules.forEach((m) => {
        const localT = smoothstep(m.startP, m.endP, p);
        const eased = easeOutBack(localT);
        m.obj.visible = localT > 0.01;
        m.obj.scale.setScalar(Math.max(0.001, localT));
        m.obj.position.y = m.targetY + (1 - eased) * 3.2;
      });

      // Logistics Truck drives smoothly along the front highway
      animTruck.visible = s4Progress > 0.02;
      animTruck.position.x = lerp(6.8, 1.5, easeOutBack(s4Progress));
      animTruck.position.y = 0.04 + (isReduced ? 0 : Math.abs(Math.sin(elapsed * 6)) * 0.015);

      // Growth Bars rise smoothly
      growthBars.forEach((bar, idx) => {
        const bT = smoothstep(0.73 + idx * 0.04, 0.93 + idx * 0.02, p);
        bar.visible = bT > 0.01;
        bar.scale.y = Math.max(0.001, bT);
        bar.position.y = ((1.1 + idx * 0.85) * bT) / 2;
      });

      // 6. Entrepreneur Protagonist Journey across all 4 scenes (with lively animation!)
      const idleBounce = isReduced ? 0 : Math.abs(Math.sin(elapsed * 2.6)) * 0.035;
      const entY = lerp(0.02, 0.64, smoothstep(0.76, 0.88, p)) + idleBounce;
      const entX = lerp(lerp(-1.3, 0.0, s3Progress), -1.3, s4Progress);
      const entZ = lerp(1.35, 1.55, s4Progress);
      entrepreneur.root.position.set(entX, entY, entZ);
      entrepreneur.root.rotation.y = lerp(
        Math.PI * 0.2,
        Math.PI * 0.28,
        s4Progress
      );

      const armWave = clamp(s2Enter * (1 - s3Progress) + s4Progress, 0, 1);
      const waveOsc = isReduced ? 0 : Math.sin(elapsed * 5.0) * 0.16 * armWave;
      entrepreneur.rightArm.rotation.x = lerp(0, -1.25, armWave);
      entrepreneur.rightArm.rotation.z = lerp(0, -0.3, armWave) + waveOsc;
      entrepreneur.leftArm.rotation.x = isReduced ? 0 : Math.sin(elapsed * 2.0) * 0.08;
      entrepreneur.headGroup.rotation.y = isReduced ? 0 : Math.sin(elapsed * 1.4) * 0.12;
      entrepreneur.headGroup.rotation.z = isReduced ? 0 : Math.sin(elapsed * 2.2) * 0.04;

      // Direct Full-Resolution HD Render Pass (No Pixelation!)
      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", updateSizes);
      window.removeEventListener("orientationchange", updateSizes);
      if (ro) ro.disconnect();
      io.disconnect();

      cardTexture.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglSupported) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-sky-50 via-white to-sky-100 rounded-3xl border border-sky-200">
        <div className="w-16 h-16 rounded-2xl bg-[#0F243C] text-[#38BDF8] flex items-center justify-center font-black text-xl mb-4 shadow-lg font-mono">
          NE➔XT
        </div>
        <h4 className="text-lg font-extrabold text-[#0F243C]">
          Etapa {activeScene + 1} de 4 • Evolución Industrial NEXT
        </h4>
        <p className="text-sm text-slate-600 max-w-md mt-2">
          Progreso de transformación empresarial: {Math.round(progress * 100)}%
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative touch-pan-y"
      aria-label="Animación interactiva 3D estilizada del crecimiento industrial con NEXT"
    />
  );
}
