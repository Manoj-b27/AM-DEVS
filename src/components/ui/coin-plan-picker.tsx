import * as React from "react";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { Check, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CoinMetal {
  rim: string;
  face: string;
  emblem: string;
  glow: string;
}

export type CoinMetalName = "bronze" | "silver" | "gold";
export type CoinBilling = "one-time" | "monthly" | "yearly";

export interface CoinPlanFeature {
  label: string;
  icon?: React.ReactNode;
}

export interface CoinPlan {
  id: string;
  name: string;
  /** Set to null when the visitor should request a custom quote. */
  price: number | null;
  /** Optional replacement text for a custom or starting price. */
  priceLabel?: string;
  yearlyPrice?: number;
  description?: string;
  features?: Array<string | CoinPlanFeature>;
  badge?: string;
  cta?: string;
  metal?: CoinMetalName | CoinMetal;
  emblem?: string;
  priceSuffix?: string;
}

export interface CoinPlanPickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSelect"> {
  plans: CoinPlan[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  onSelect?: (plan: CoinPlan, billing: CoinBilling) => void;
  emblem?: string;
  eyebrow?: string;
  footnote?: string;
  currency?: string;
  billing?: CoinBilling;
  showBilling?: boolean;
  /** Only used when showBilling is true. */
  yearlyDiscount?: number;
  fontFamily?: string;
}

export const COIN_METALS: Record<CoinMetalName, CoinMetal> = {
  bronze: { rim: "#d9946c", face: "#70402b", emblem: "#f8d9c5", glow: "#ff8a4c" },
  silver: { rim: "#f0f3f7", face: "#868d98", emblem: "#ffffff", glow: "#9dbdff" },
  gold: { rim: "#f4d27a", face: "#8f6a1e", emblem: "#fff4cf", glow: "#ffc940" },
};

const DEFAULT_EMBLEM =
  "M12 1.5c.7 5.8 4.7 9.8 10.5 10.5C16.7 12.7 12.7 16.7 12 22.5 11.3 16.7 7.3 12.7 1.5 12 7.3 11.3 11.3 7.3 12 1.5Z";

const FONT = '"Outfit", "Lexend", ui-sans-serif, system-ui, sans-serif';

const metalOf = (plan: CoinPlan, index: number): CoinMetal =>
  typeof plan.metal === "object"
    ? plan.metal
    : COIN_METALS[plan.metal ?? (["bronze", "silver", "gold"] as const)[index % 3]];

function emblemGeometry(pathData: string): THREE.BufferGeometry | null {
  const safePath = pathData.replace(/"/g, "");
  const parsed = new SVGLoader().parse(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${safePath}" /></svg>`,
  );
  const shapes = parsed.paths.flatMap((path) => path.toShapes());
  if (!shapes.length) return null;

  const bounds = new THREE.Box2();
  shapes.forEach((shape) => shape.getPoints(10).forEach((point) => bounds.expandByPoint(point)));
  const dimensions = bounds.getSize(new THREE.Vector2());
  const scale = 1.12 / Math.max(dimensions.x, dimensions.y, 0.0001);
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.14 / scale,
    bevelEnabled: true,
    bevelThickness: 0.025 / scale,
    bevelSize: 0.018 / scale,
    bevelOffset: -0.01 / scale,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geometry.rotateX(Math.PI);
  geometry.scale(scale, scale, scale);
  geometry.center();
  return geometry;
}

function createEnvironment(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = new THREE.Scene();
  environment.background = new THREE.Color("#161a24");
  const disposable: Array<{ dispose: () => void }> = [];

  const addPanel = (width: number, height: number, intensity: number, position: [number, number, number], color = 0xffffff) => {
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const panel = new THREE.Mesh(geometry, material);
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    environment.add(panel);
    disposable.push(geometry, material);
  };

  addPanel(20, 12, 6, [0, 13, 5]);
  addPanel(3, 14, 9, [-13, 2, 7], 0xffead7);
  addPanel(3, 14, 8, [13, 2, 7], 0xdce8ff);
  addPanel(12, 7, 3, [0, 5, 15]);
  addPanel(24, 8, 2, [0, 5, -14]);

  const target = pmrem.fromScene(environment, 0.03);
  disposable.forEach((item) => item.dispose());
  pmrem.dispose();
  return target;
}

function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  if (!context) return new THREE.CanvasTexture(canvas);

  const center = 256;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, "rgba(255,255,255,.9)");
  gradient.addColorStop(0.28, "rgba(255,255,255,.42)");
  gradient.addColorStop(0.58, "rgba(255,255,255,.12)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const RIM_PROFILE: Array<[number, number]> = [
  [0.78, 0.05], [0.81, 0.085], [0.85, 0.11], [0.94, 0.11], [0.98, 0.09],
  [1, 0.045], [1, -0.045], [0.98, -0.09], [0.94, -0.11], [0.85, -0.11], [0.81, -0.085], [0.78, -0.05],
];

interface SceneInput {
  metal: CoinMetal;
  emblem: string;
}

interface SceneControls {
  active: number;
  pick: (index: number) => void;
  step: (direction: number) => void;
}

function createCoinScene(mount: HTMLDivElement, inputs: SceneInput[], controls: SceneControls) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;outline:none;touch-action:pan-y";
  mount.appendChild(renderer.domElement);

  const canvas = renderer.domElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new THREE.Scene();
  const environment = createEnvironment(renderer);
  scene.environment = environment.texture;

  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 70);
  camera.position.set(0, 0.1, 9.6);
  camera.lookAt(0, 0, 0);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.7);
  keyLight.position.set(-3, 5, 6);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x9dbdff, 22, 12, 2);
  fillLight.position.set(0, 0.2, -1.2);
  scene.add(fillLight);

  const disposable: Array<{ dispose: () => void }> = [environment];
  const keep = <T extends { dispose: () => void }>(resource: T) => {
    disposable.push(resource);
    return resource;
  };

  const rimGeometry = keep(new THREE.LatheGeometry(
    RIM_PROFILE.map(([radius, height]) => new THREE.Vector2(radius, height)),
    112,
  ));
  const faceGeometry = keep(new THREE.CylinderGeometry(0.805, 0.805, 0.105, 96));
  const grooveGeometry = keep(new THREE.TorusGeometry(0.68, 0.012, 10, 96));
  const hitGeometry = keep(new THREE.CircleGeometry(1.03, 40));
  const hitMaterial = keep(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));

  const emblemCache = new Map<string, THREE.BufferGeometry | null>();
  const getEmblem = (path: string) => {
    if (!emblemCache.has(path)) {
      try {
        const geometry = emblemGeometry(path);
        if (geometry) keep(geometry);
        emblemCache.set(path, geometry);
      } catch {
        emblemCache.set(path, null);
      }
    }
    return emblemCache.get(path) ?? null;
  };

  const count = inputs.length;
  const stepAngle = (Math.PI * 2) / Math.max(count, 3);
  const coins = inputs.map((input, index) => {
    const rimMaterial = keep(new THREE.MeshPhysicalMaterial({
      color: input.metal.rim, metalness: 1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08,
    }));
    const faceMaterial = keep(new THREE.MeshPhysicalMaterial({
      color: input.metal.face, metalness: 0.92, roughness: 0.38,
    }));
    const emblemMaterial = keep(new THREE.MeshPhysicalMaterial({
      color: input.metal.emblem, metalness: 0.82, roughness: 0.2, clearcoat: 1,
    }));

    const group = new THREE.Group();
    const tilt = new THREE.Group();
    const spin = new THREE.Group();
    group.add(tilt);
    tilt.add(spin);

    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(faceGeometry, faceMaterial);
    face.rotation.x = Math.PI / 2;
    spin.add(rim, face);

    [1, -1].forEach((side) => {
      const groove = new THREE.Mesh(grooveGeometry, rimMaterial);
      groove.position.z = side * 0.052;
      spin.add(groove);
      const geometry = getEmblem(input.emblem);
      if (!geometry) return;
      const emblem = new THREE.Mesh(geometry, emblemMaterial);
      emblem.position.z = side * 0.105;
      if (side < 0) emblem.rotation.y = Math.PI;
      spin.add(emblem);
    });

    const hitArea = new THREE.Mesh(hitGeometry, hitMaterial);
    hitArea.userData.planIndex = index;
    group.add(hitArea);
    scene.add(group);

    return {
      group,
      tilt,
      spin,
      hitArea,
      materials: [rimMaterial, faceMaterial, emblemMaterial],
      glow: new THREE.Color(input.metal.glow),
      spinAt: -10,
      hover: 0,
    };
  });

  const glowTexture = keep(createGlowTexture());
  const glowMaterial = keep(new THREE.MeshBasicMaterial({
    map: glowTexture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    opacity: 0.78,
  }));
  const glowPlane = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), glowMaterial);
  glowPlane.position.set(0, 0, -3.1);
  glowPlane.scale.setScalar(6.2);
  scene.add(glowPlane);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = -1;
  let pointerInside = false;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let pointerDown = false;
  let elapsed = 0;
  let last = performance.now();
  let activePosition = controls.active;
  let lastActive = controls.active;
  let animationFrame = 0;
  let running = false;

  const locate = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    );
  };

  const hitTest = () => {
    raycaster.setFromCamera(pointer, camera);
    const result = raycaster.intersectObjects(coins.map((coin) => coin.hitArea), false)[0];
    return result ? Number(result.object.userData.planIndex) : -1;
  };

  const onPointerMove = (event: PointerEvent) => {
    locate(event);
    pointerInside = true;
    const next = hitTest();
    if (next !== hovered) {
      hovered = next;
      canvas.style.cursor = next >= 0 ? "pointer" : "";
    }
  };
  const onPointerLeave = () => {
    pointerInside = false;
    pointerDown = false;
    hovered = -1;
    canvas.style.cursor = "";
  };
  const onPointerDown = (event: PointerEvent) => {
    locate(event);
    pointerDown = true;
    pointerDownX = event.clientX;
    pointerDownY = event.clientY;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (!pointerDown) return;
    pointerDown = false;
    const deltaX = event.clientX - pointerDownX;
    const deltaY = event.clientY - pointerDownY;
    if (Math.abs(deltaX) > 38 && Math.abs(deltaX) > Math.abs(deltaY)) {
      controls.step(deltaX < 0 ? 1 : -1);
      return;
    }
    locate(event);
    const index = hitTest();
    if (index >= 0) controls.pick(index);
  };

  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerLeave);

  const resize = () => {
    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    const aspect = width / height;
    renderer.setSize(width, height, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);
  resize();

  const frame = () => {
    animationFrame = requestAnimationFrame(frame);
    const now = performance.now();
    const delta = Math.min((now - last) / 1000, 0.05);
    last = now;
    elapsed += delta;
    const ease = (speed: number) => 1 - Math.exp(-delta * speed);

    if (controls.active !== lastActive) {
      lastActive = controls.active;
      if (coins[lastActive]) coins[lastActive].spinAt = elapsed;
    }

    let difference = (controls.active - activePosition) % count;
    if (difference > count / 2) difference -= count;
    if (difference < -count / 2) difference += count;
    activePosition += reducedMotion ? difference : difference * ease(5.5);

    const aspect = camera.aspect || 1.5;
    // Keep all three coins in view on narrow phones; widen the carousel on desktop.
    const spread = Math.min(2.72, Math.max(1.48, aspect * 1.31));
    const depth = 1.28;
    const targetGlow = coins[controls.active]?.glow;

    coins.forEach((coin, index) => {
      let distance = (index - activePosition) % count;
      if (distance > count / 2) distance -= count;
      if (distance < -count / 2) distance += count;
      const angle = distance * stepAngle;
      const front = Math.max(0, 1 - Math.abs(distance));
      coin.hover += ((hovered === index ? 1 : 0) - coin.hover) * ease(9);

      coin.group.position.set(
        Math.sin(angle) * spread,
        Math.sin(elapsed * 1.05 + index * 2) * 0.045 * (reducedMotion ? 0 : 1),
        (Math.cos(angle) - 1) * depth,
      );
      coin.group.scale.setScalar(0.84 + front * 0.24 + coin.hover * 0.045);
      coin.tilt.rotation.set(
        -0.13 - (pointerInside ? pointer.y : 0) * 0.13 * front,
        -angle * 0.2 - 0.36 * front + (pointerInside ? pointer.x : 0) * 0.18 * front,
        -0.12,
      );
      const spinProgress = Math.min(1, (elapsed - coin.spinAt) / 1.05);
      const spin = reducedMotion ? 0 : (1 - Math.pow(1 - spinProgress, 3)) * Math.PI * 2;
      coin.spin.rotation.y = spin + Math.sin(elapsed * 0.72 + index) * 0.1 * front * (reducedMotion ? 0 : 1);
      coin.spin.rotation.x = Math.cos(elapsed * 0.62 + index) * 0.04 * front * (reducedMotion ? 0 : 1);
      const environmentIntensity = 0.65 + front * 0.55 + coin.hover * 0.16;
      coin.materials.forEach((material) => { material.envMapIntensity = environmentIntensity; });
    });

    if (targetGlow) glowMaterial.color.lerp(targetGlow, ease(4));
    glowMaterial.opacity = 0.75 + Math.sin(elapsed * 1.6) * 0.06 * (reducedMotion ? 0 : 1);
    glowPlane.scale.setScalar(6 + Math.sin(elapsed * 1.6) * 0.12 * (reducedMotion ? 0 : 1));
    fillLight.color.copy(glowMaterial.color);
    renderer.render(scene, camera);
  };

  const start = () => {
    if (running) return;
    running = true;
    last = performance.now();
    animationFrame = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(animationFrame);
  };

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) start();
    else stop();
  }, { threshold: 0.04 });
  intersectionObserver.observe(mount);
  start();

  return () => {
    stop();
    resizeObserver.disconnect();
    intersectionObserver.disconnect();
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerLeave);
    disposable.forEach((resource) => resource.dispose());
    renderer.dispose();
    canvas.remove();
  };
}

export function CoinPlanPicker({
  plans,
  value,
  defaultValue,
  onValueChange,
  onSelect,
  emblem = DEFAULT_EMBLEM,
  eyebrow = "Select your website package",
  footnote = "Indicative project pricing · Scope and final quote confirmed before kickoff.",
  currency = "₹",
  billing = "one-time",
  showBilling = false,
  yearlyDiscount = 0.2,
  fontFamily = FONT,
  className,
  style,
  ...props
}: CoinPlanPickerProps) {
  const mountRef = React.useRef<HTMLDivElement>(null);
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? plans[0]?.id ?? "");
  const [isChosen, setIsChosen] = React.useState(false);
  const [activeBilling, setActiveBilling] = React.useState<CoinBilling>(billing);
  const currentValue = value ?? internalValue;
  const activeIndex = Math.max(0, plans.findIndex((plan) => plan.id === currentValue));
  const activePlan = plans[activeIndex];
  const metals = React.useMemo(() => plans.map(metalOf), [plans]);
  const activeMetal = metals[activeIndex] ?? COIN_METALS.silver;
  const liveRef = React.useRef<SceneControls>({ active: activeIndex, pick: () => undefined, step: () => undefined });
  liveRef.current.active = activeIndex;

  const choose = React.useCallback((index: number) => {
    if (!plans.length) return;
    const nextIndex = (index + plans.length) % plans.length;
    const nextPlan = plans[nextIndex];
    if (!nextPlan) return;
    if (value === undefined) setInternalValue(nextPlan.id);
    setIsChosen(false);
    onValueChange?.(nextPlan.id);
  }, [onValueChange, plans, value]);

  liveRef.current.pick = choose;
  liveRef.current.step = (direction) => choose(activeIndex + direction);

  const signature = React.useMemo(
    () => plans.map((plan, index) => `${plan.id}|${Object.values(metals[index] ?? {}).join(",")}|${plan.emblem ?? emblem}`).join(";"),
    [plans, metals, emblem],
  );

  React.useEffect(() => {
    const mount = mountRef.current;
    if (!mount || plans.length === 0) return;
    try {
      return createCoinScene(
        mount,
        plans.map((plan, index) => ({ metal: metals[index], emblem: plan.emblem ?? emblem })),
        liveRef.current,
      );
    } catch (error) {
      console.error("Unable to initialise the 3D pricing coins:", error);
      mount.dataset.webglUnavailable = "true";
      return undefined;
    }
  }, [signature]);

  React.useEffect(() => {
    setActiveBilling(billing);
  }, [billing]);

  if (!activePlan) return null;

  const displayedAmount = activePlan.price === null
    ? null
    : (activeBilling === "yearly"
      ? (activePlan.yearlyPrice ?? activePlan.price * (1 - yearlyDiscount))
      : activePlan.price);
  const shownPrice = displayedAmount === null
    ? (activePlan.priceLabel ?? "Custom quote")
    : `${currency}${Math.round(displayedAmount).toLocaleString("en-IN")}`;
  const hasNumericPrice = displayedAmount !== null;
  const features = (activePlan.features ?? []).map((feature) =>
    typeof feature === "string" ? { label: feature } : feature,
  );
  const selectedGlow = activeMetal.glow;

  const handleChoosePlan = () => {
    setIsChosen(true);
    onSelect?.(activePlan, activeBilling);
  };

  return (
    <div
      className={cn("am-coin-picker relative mx-auto w-full max-w-[760px]", className)}
      style={{ fontFamily, ...style }}
      {...props}
    >
      <div className="am-coin-picker__inner relative overflow-hidden rounded-[30px] border border-white/15 bg-[#030a1e] px-4 pb-5 pt-5 text-white shadow-[0_30px_90px_-42px_rgba(0,0,0,.9)] sm:rounded-[36px] sm:px-7 sm:pb-7 sm:pt-7 lg:px-9 lg:pb-8">
        <div className="text-center">
          <p className="text-[14px] font-semibold uppercase tracking-[.08em] text-slate-300 sm:text-[16px]">
            {eyebrow}
          </p>
          <div className="mt-2 flex min-h-[54px] flex-wrap items-center justify-center gap-x-3 gap-y-2 sm:min-h-[62px]">
            <h2 key={activePlan.id} className="text-[clamp(2.5rem,7vw,4rem)] font-extrabold uppercase leading-[0.98] tracking-[-.055em]">
              {activePlan.name}
            </h2>
            {activePlan.badge && (
              <span className="inline-flex items-center rounded-full border px-3 py-1.5 text-[12px] font-bold leading-none sm:text-[13px]"
                style={{ color: selectedGlow, borderColor: `${selectedGlow}66`, backgroundColor: `${selectedGlow}1f` }}>
                {activePlan.badge}
              </span>
            )}
          </div>
        </div>

        <div className="relative mx-auto mt-2 w-full max-w-[680px]" style={{ aspectRatio: "16 / 8.8" }}>
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[74%] w-[68%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-opacity duration-500"
            style={{ background: `radial-gradient(circle, ${selectedGlow}45 0%, ${selectedGlow}16 48%, transparent 74%)` }}
          />
          <div ref={mountRef} className="absolute inset-0 z-10" aria-label="Interactive 3D plan coins" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-between px-1 text-[11px] font-medium text-slate-400 sm:text-xs">
            <span className="rounded-full bg-[#030a1e]/55 px-2 py-1 backdrop-blur">Drag or tap a coin</span>
            <span className="rounded-full bg-[#030a1e]/55 px-2 py-1 backdrop-blur">Swipe to explore</span>
          </div>
        </div>

        <div className="relative mt-2 grid grid-cols-3 gap-1 rounded-full border border-white/10 bg-white/[.055] p-1 sm:mt-3 sm:gap-2 sm:p-1.5" role="radiogroup" aria-label="Website package">
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-1 top-1 rounded-full bg-[#0f2a5c] shadow-[0_2px_12px_rgba(0,0,0,.3)] transition-transform duration-500"
            style={{ left: 4, width: `calc((100% - 8px) / ${plans.length})`, transform: `translateX(${activeIndex * 100}%)` }}
          />
          {plans.map((plan, index) => (
            <button
              key={plan.id}
              type="button"
              role="radio"
              aria-checked={index === activeIndex}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => choose(index)}
              className={cn(
                "relative z-10 flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-full px-1.5 text-[13px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 sm:min-h-[50px] sm:gap-2 sm:px-3 sm:text-[15px]",
                index === activeIndex ? "text-white" : "text-slate-300 hover:text-white",
              )}
            >
              <span className="h-2.5 w-2.5 shrink-0 rounded-full sm:h-3 sm:w-3" style={{ background: `linear-gradient(135deg,#fff,${metals[index].rim},${metals[index].face})`, boxShadow: `0 0 10px ${metals[index].glow}` }} />
              <span className="truncate">{plan.name}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-[24px] border border-white/[.07] bg-[#061230]/90 p-4 sm:mt-5 sm:rounded-[28px] sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span key={`${activePlan.id}-${activeBilling}`} className="text-[clamp(2.35rem,7vw,3.4rem)] font-extrabold leading-none tracking-[-.05em] tabular-nums">
                  {shownPrice}
                </span>
                {hasNumericPrice && <span className="pb-1 text-[15px] font-medium text-slate-300 sm:text-[17px]">{activePlan.priceSuffix ?? (activeBilling === "one-time" ? "one-time" : activeBilling === "yearly" ? "/ month, billed yearly" : "/ month")}</span>}
              </div>
              {activePlan.description && <p className="mt-2 max-w-2xl text-[16px] leading-relaxed text-slate-300 sm:text-[18px]">{activePlan.description}</p>}
            </div>
            {showBilling && (
              <button type="button" role="switch" aria-checked={activeBilling === "yearly"}
                onClick={() => setActiveBilling((current) => current === "yearly" ? "monthly" : "yearly")}
                className="mb-1 flex min-h-[42px] items-center gap-2 rounded-full border border-white/10 px-3 text-[13px] font-semibold text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300">
                {activeBilling === "yearly" ? "Yearly" : "Monthly"}
                <span className="rounded-full bg-sky-300/15 px-2 py-1 text-sky-200">-{Math.round(yearlyDiscount * 100)}%</span>
              </button>
            )}
          </div>

          {features.length > 0 && (
            <ul className="mt-4 grid gap-3 sm:mt-5 sm:gap-3.5">
              {features.map((feature) => (
                <li key={`${activePlan.id}-${feature.label}`} className="flex items-start gap-3 text-[15px] leading-snug text-slate-100 sm:gap-3.5 sm:text-[17px]">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sky-200 text-[#030a1e] sm:h-[22px] sm:w-[22px]">
                    {feature.icon ?? <Check size={14} strokeWidth={3} />}
                  </span>
                  <span>{feature.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={handleChoosePlan}
          className="mt-4 flex min-h-[58px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#e3f6ff] to-[#6cc4ff] px-5 text-[17px] font-extrabold text-[#030a1e] shadow-[0_14px_32px_-18px_rgba(85,184,255,.9)] transition hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#030a1e] sm:min-h-[64px] sm:text-[18px]"
        >
          {isChosen ? <><CheckCircle2 size={20} /> {activePlan.name} selected</> : (activePlan.cta ?? `Choose ${activePlan.name}`)}
          {!isChosen && <ChevronRight size={20} />}
        </button>
        {footnote && <p className="mx-auto mt-3 max-w-xl text-center text-[12px] leading-relaxed text-slate-400 sm:mt-4 sm:text-[13px]">{footnote}</p>}

        <div className="mt-3 flex items-center justify-center gap-3 sm:hidden">
          <button type="button" onClick={() => choose(activeIndex - 1)} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-slate-200" aria-label="Previous plan"><ChevronLeft size={18} /></button>
          <span className="text-xs text-slate-400">{activeIndex + 1} of {plans.length}</span>
          <button type="button" onClick={() => choose(activeIndex + 1)} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-slate-200" aria-label="Next plan"><ChevronRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}

export default CoinPlanPicker;