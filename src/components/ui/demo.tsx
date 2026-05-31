"use client"

import React, { useState } from "react";
import { MeshGradient as OriginalMeshGradient, DotOrbit as OriginalDotOrbit } from "@paper-design/shaders-react";
import { Sparkles, Sliders, Layers, Copy, Check } from "lucide-react";

const MeshGradient = OriginalMeshGradient as any;
const DotOrbit = OriginalDotOrbit as any;

export default function DemoOne() {
  const [intensity, setIntensity] = useState(1.5);
  const [speed, setSpeed] = useState(1.0);
  const [activeEffect, setActiveEffect] = useState("mesh");
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText("pnpm i 21st");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  return (
    <div className="w-full h-[650px] rounded-3xl bg-black relative overflow-hidden border border-zinc-850 shadow-2xl">
      {activeEffect === "mesh" && (
        <MeshGradient
          className="w-full h-full absolute inset-0"
          colors={["#0a0a0c", "#18181b", "#27272a", "#52525b"]}
          speed={speed}
          backgroundColor="#000000"
        />
      )}

      {activeEffect === "dots" && (
        <div className="w-full h-full absolute inset-0 bg-black">
          <DotOrbit
            className="w-full h-full"
            dotColor="#71717a"
            orbitColor="#27272a"
            speed={speed}
            intensity={intensity}
          />
        </div>
      )}

      {activeEffect === "combined" && (
        <>
          <MeshGradient
            className="w-full h-full absolute inset-0 animate-pulse"
            colors={["#0a0a0c", "#18181b", "#27272a", "#52525b"]}
            speed={speed * 0.5}
            // @ts-ignore
            wireframe="true"
            backgroundColor="#000000"
          />
          <div className="w-full h-full absolute inset-0 opacity-60">
            <DotOrbit
              className="w-full h-full"
              dotColor="#a1a1aa"
              orbitColor="#3f3f46"
              speed={speed * 1.5}
              intensity={intensity * 0.8}
            />
          </div>
        </>
      )}

      {/* Decorative SVG Glass Distortion */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/65 via-transparent to-transparent" />

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10">
        
        {/* Header - Display Typography */}
        <div className="flex justify-between items-start pointer-events-auto w-full">
          <div>
            <span className="text-[10px] font-extrabold tracking-wider text-zinc-400 bg-zinc-500/15 border border-zinc-500/20 py-1 px-3 rounded-full uppercase flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 animate-pulse text-zinc-400" />
              Ambient Canvas Shader
            </span>
            <h3 className="text-xl font-black text-white mt-1.5 tracking-tight leading-none">
              Monochrome Grey Ambient Model
            </h3>
            <p className="text-[11px] text-zinc-400 mt-1 max-w-sm">
              An elegant combination of dynamic mesh fluid gradients and harmonic dot orbits powered by Paper Design.
            </p>
          </div>
          
          <div className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800/60 rounded-full px-3 py-1 text-[9px] font-mono text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-ping" />
            Active: {activeEffect}
          </div>
        </div>

        {/* Center UI Display */}
        <div className="flex items-center justify-center pointer-events-none w-full my-auto">
          <div className="text-center font-mono text-xs text-white/50 backdrop-blur-md bg-black/45 border border-zinc-800/40 p-4 rounded-2xl pointer-events-auto">
            <div className="text-zinc-400/80 font-bold">...21st-cli...</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-zinc-300">pnpm i 21st.dev</span>
              <button
                onClick={copyToClipboard}
                className="opacity-40 hover:opacity-100 transition-opacity text-zinc-400 hover:text-zinc-300 cursor-pointer"
                title="Copy to clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Panel Controls - Staggered Row */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-end gap-4 w-full">
          
          {/* Effect Controls */}
          <div className="pointer-events-auto bg-black/75 backdrop-blur-md border border-zinc-850 rounded-2xl p-3.5 flex flex-col gap-2 max-w-sm w-full md:w-auto">
            <span className="text-[9px] font-bold text-zinc-400 tracking-wider uppercase flex items-center gap-1">
              <Layers className="w-3 h-3" />
              Toggle Effect Layers
            </span>
            <div className="grid grid-cols-3 gap-1.5 md:flex md:flex-row">
              {["mesh", "dots", "combined"].map((effect) => (
                <button
                  key={effect}
                  onClick={() => setActiveEffect(effect)}
                  className={`py-1.5 px-3.5 rounded-lg text-[10px] font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
                    activeEffect === effect
                      ? "bg-zinc-700 text-white font-black scale-102 shadow-lg shadow-zinc-950"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                  }`}
                >
                  {effect}
                </button>
              ))}
            </div>
          </div>

          {/* Parameter Controls */}
          <div className="pointer-events-auto bg-black/75 backdrop-blur-md border border-zinc-850 rounded-2xl p-4 space-y-3.5 max-w-sm w-full">
            <span className="text-[9px] font-bold text-zinc-400 tracking-wider uppercase flex items-center gap-1">
              <Sliders className="w-3 h-3" />
              Adjust Render Speed & Intensity
            </span>
            
            <div className="grid grid-cols-1 gap-3">
              {/* Speed Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-mono text-zinc-400 font-bold uppercase">
                  <span>Speed Velocity</span>
                  <span className="text-zinc-450 text-zinc-400">{speed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3.0"
                  step="0.1"
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="w-full accent-zinc-550 accent-zinc-500 h-1 bg-zinc-900 rounded-lg cursor-pointer"
                />
              </div>

              {/* Intensity Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] font-mono text-zinc-400 font-bold uppercase">
                  <span>Shader Intensity</span>
                  <span className="text-zinc-450 text-zinc-400">{intensity.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="3.0"
                  step="0.1"
                  value={intensity}
                  onChange={(e) => setIntensity(parseFloat(e.target.value))}
                  className="w-full accent-zinc-550 accent-zinc-500 h-1 bg-zinc-900 rounded-lg cursor-pointer animate-none"
                  disabled={activeEffect === "mesh"}
                />
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Lighting overlay effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-1/4 left-1/3 w-32 h-32 bg-zinc-500/5 rounded-full blur-3xl animate-pulse"
          style={{ animationDuration: `${3 / speed}s` }}
        />
        <div
          className="absolute bottom-1/3 right-1/4 w-24 h-24 bg-zinc-400/5 rounded-full blur-2xl animate-pulse"
          style={{ animationDuration: `${2 / speed}s`, animationDelay: "1s" }}
        />
        <div
          className="absolute top-1/2 right-1/3 w-20 h-20 bg-zinc-950/10 rounded-full blur-xl animate-pulse"
          style={{ animationDuration: `${4 / speed}s`, animationDelay: "0.5s" }}
        />
      </div>
    </div>
  );
}

export { DemoOne };
