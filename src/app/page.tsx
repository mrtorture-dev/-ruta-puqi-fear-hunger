"use client";

import Link from "next/link";
import { Skull } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const [hasEntered, setHasEntered] = useState(false);

  const languages = [
    { id: "cpp", name: "C++", color: "border-red-900", hover: "hover:bg-red-900/20" },
    { id: "csharp", name: "C#", color: "border-purple-900", hover: "hover:bg-purple-900/20" },
    { id: "python", name: "Python", color: "border-green-900", hover: "hover:bg-green-900/20" }
  ];

  if (!hasEntered) {
    return (
      <div 
        onClick={() => setHasEntered(true)}
        className="flex h-screen w-full items-center justify-center bg-black cursor-pointer group transition-all duration-1000"
      >
        <div className="text-center">
          <Skull size={48} className="mx-auto mb-6 text-red-900 group-hover:scale-110 transition-transform duration-500" />
          <h1 className="text-xl md:text-2xl font-mono text-red-800 tracking-widest animate-pulse">
            HAZ CLIC PARA DESCENDER AL ABISMO
          </h1>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0a] p-8 font-mono animate-in fade-in duration-1000">
      {/* Audio de ambiente constante y armónico que inicia automáticamente */}
      <audio src="/bgm.mp3" autoPlay loop className="hidden" />
      
      <div className="text-center max-w-2xl">
        <Skull size={64} className="mx-auto mb-6 text-red-900" />
        <h1 className="text-4xl md:text-5xl font-bold mb-4 text-red-800 tracking-tighter uppercase">
          Ruta de PUCP: Survival
        </h1>
        <p className="mb-12 text-[#a39580] text-lg">
          Elige tu camino. Si tu código falla, pagarás con tu cordura. Sobrevive a la mazmorra y reclama tu alma (NFT).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {languages.map((lang) => (
            <Link 
              key={lang.id} 
              href={`/${lang.id}`}
              className={`p-6 border ${lang.color} bg-[#111] ${lang.hover} transition-all duration-300 rounded-sm flex flex-col items-center gap-4 group`}
            >
              <span className="text-3xl font-black text-gray-400 group-hover:text-white transition-colors">
                {lang.name}
              </span>
              <span className="text-xs text-red-700 uppercase tracking-widest font-bold">
                Entrar
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
