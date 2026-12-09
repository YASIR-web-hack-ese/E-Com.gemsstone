"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import type { GemstoneType, Material } from "@/types";
import { resolveAssetUrl } from "@/utils/format";

interface WebgiRingViewerProps {
  modelUrl: string;
  gemstones: GemstoneType[];
  materials: Material[];
  selectedGem?: GemstoneType | null;
  selectedMaterial?: Material | null;
  onSelectGem?: (gem: GemstoneType) => void;
  onSelectMaterial?: (mat: Material) => void;
}

export function WebgiRingViewer({
  modelUrl,
  gemstones,
  materials,
  selectedGem,
  selectedMaterial,
  onSelectGem,
  onSelectMaterial,
}: WebgiRingViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const viewerRef = useRef<any>(null);
  const configuratorRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    let disposed = false;

    async function initWebGI() {
      if (!canvasRef.current) return;
      try {
        setLoading(true);
        setError(null);
        const webgi = await import("webgi");
        if (disposed) return;

        class NextMaterialConfiguratorPlugin extends webgi.MaterialConfiguratorBasePlugin {
          static PluginType = "MaterialConfiguratorPlugin";
        }

        const viewer = new webgi.ViewerApp({
          canvas: canvasRef.current,
          useRgbm: true,
        });
        viewerRef.current = viewer;

        const manager = await viewer.addPlugin(webgi.AssetManagerPlugin);
        await webgi.addBasePlugins(viewer);
        const configurator = await viewer.addPlugin(NextMaterialConfiguratorPlugin);
        configuratorRef.current = configurator;

        await viewer.addPlugin(webgi.NormalBufferPlugin, true);
        await viewer.addPlugin(webgi.SSBevelPlugin, true);
        viewer.renderer.refreshPipeline();

        await manager.addFromPath(modelUrl);
        if (disposed) return;

        const tonemap = viewer.getPlugin(webgi.TonemapPlugin);
        if (tonemap) tonemap.contrast = 1.06;

        const camera = viewer.scene.activeCamera;
        camera.setCameraOptions({ controlsEnabled: true });
        if (camera.controls) {
          camera.controls.enablePan = false;
          camera.controls.autoRotate = true;
          camera.controls.minDistance = 3;
          camera.controls.maxDistance = 15;
        }
        setLoading(false);
      } catch (err) {
        if (!disposed) {
          setError("Interactive WebGI 3D canvas requires WebGL support.");
          setLoading(false);
        }
      }
    }

    initWebGI();

    return () => {
      disposed = true;
      try {
        viewerRef.current?.dispose?.();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, [modelUrl]);

  function applyWebGiVariation(groupTitle: "Gem" | "Metal", targetKey: string) {
    const configurator = configuratorRef.current;
    if (!configurator?.variations) return;
    const variation = configurator.variations.find(
      (v: any) => v.title?.toLowerCase() === groupTitle.toLowerCase()
    );
    if (!variation) return;
    const match = variation.materials?.find(
      (m: any) => m.name?.toLowerCase() === targetKey.toLowerCase()
    );
    if (match) {
      configurator.applyVariation(variation, match.uuid);
    }
  }

  function handleGemPick(gem: GemstoneType) {
    onSelectGem?.(gem);
    applyWebGiVariation("Gem", gem.webgi_material_key || gem.name);
  }

  function handleMaterialPick(mat: Material) {
    onSelectMaterial?.(mat);
    applyWebGiVariation("Metal", mat.raw_key || mat.name);
  }

  function toggleRotate() {
    const next = !autoRotate;
    setAutoRotate(next);
    const controls = viewerRef.current?.scene?.activeCamera?.controls;
    if (controls) controls.autoRotate = next;
  }

  return (
    <div className="rounded-2xl border border-white/85 bg-white/65 p-4 backdrop-blur-xl shadow-[0_8px_32px_rgba(15,23,42,0.06)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#D97706]" />
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#B45309]">
            WebGI 3D Ring Configurator
          </span>
        </div>
        <button
          type="button"
          onClick={toggleRotate}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/80 px-3 py-1 font-mono text-[11px] font-medium text-[#0F172A] shadow-sm transition-all hover:border-[#D97706]/50 hover:text-[#B45309] active:scale-95"
        >
          <RotateCcw className="h-3 w-3" />
          {autoRotate ? "Auto-Spin: ON" : "Auto-Spin: OFF"}
        </button>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/85 bg-gradient-to-br from-[#F8F9FA] via-[#EEF2F6] to-[#F5F0E6] shadow-inner">
        <canvas ref={canvasRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-white/80 backdrop-blur-md">
            <div className="text-center">
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-[#B45309] border-t-transparent" />
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[#475569]">
                Loading 3D Ring Model...
              </p>
            </div>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 grid place-items-center bg-white/85 p-6 text-center backdrop-blur-md">
            <p className="text-sm text-[#475569]">{error}</p>
          </div>
        )}
      </div>

      {/* Real Swatch Controls from PostgreSQL + realvwr-scroll */}
      <div className="mt-4 space-y-4">
        <div>
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
            Gemstone Cut &amp; Hue ({selectedGem?.name || "Select"})
          </p>
          <div className="flex flex-wrap gap-2">
            {gemstones.map((gem) => {
              const active = selectedGem?.slug === gem.slug;
              return (
                <button
                  key={gem.id}
                  type="button"
                  onClick={() => handleGemPick(gem)}
                  title={gem.name}
                  className={`flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-all active:scale-95 ${
                    active
                      ? "border-amber-400 bg-amber-50/90 text-[#B45309] shadow-sm"
                      : "border-white/85 bg-white/75 text-[#475569] hover:border-amber-300/60 hover:text-[#0F172A]"
                  }`}
                >
                  <img
                    src={resolveAssetUrl(gem.swatch_image)}
                    alt={gem.name}
                    className="h-5 w-5 rounded-full border border-white object-cover shadow-sm"
                  />
                  <span>{gem.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
            Precious Metal Alloy ({selectedMaterial?.name || "Select"})
          </p>
          <div className="flex flex-wrap gap-2">
            {materials.map((mat) => {
              const active = selectedMaterial?.slug === mat.slug;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => handleMaterialPick(mat)}
                  className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                    active
                      ? "border-amber-400 bg-amber-50/90 text-[#B45309] shadow-sm"
                      : "border-white/85 bg-white/75 text-[#475569] hover:border-amber-300/60 hover:text-[#0F172A]"
                  }`}
                >
                  <img
                    src={resolveAssetUrl(mat.swatch_image)}
                    alt={mat.name}
                    className="h-5 w-5 rounded-full border border-white object-cover shadow-sm"
                  />
                  <span>{mat.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
