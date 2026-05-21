"use client";

import { useEffect, useRef } from "react";
import { X, Loader2, Wallet } from "lucide-react";
import { WalletProvider } from "@/hooks/useWallet";

interface WalletModalProps {
  wallets: WalletProvider[];
  isConnecting: boolean;
  error: string | null;
  onConnect: (walletId: string) => void;
  onClose: () => void;
}

export default function WalletModal({ wallets, isConnecting, error, onConnect, onClose }: WalletModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div
      ref={overlayRef}
      onClick={(e) => { if (e.target === overlayRef.current) onClose(); }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300"
    >
      <div className="relative w-full max-w-md bg-[#0d0d0d] border border-[#333] shadow-2xl p-8 font-mono">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Wallet size={22} className="text-red-700" />
            <h2 className="text-lg font-bold text-red-800 uppercase tracking-widest">
              Vincular Alma
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <p className="text-gray-500 text-sm mb-6 italic leading-relaxed">
          Para reclamar tu NFT de Supervivencia, debes vincular tu alma digital con una de las siguientes entidades detectadas en tu navegador.
        </p>

        {/* Wallet list */}
        {wallets.length === 0 ? (
          <div className="border border-red-900/50 bg-red-950/20 p-4 text-center">
            <p className="text-red-500 text-sm">
              No se detectó ninguna wallet en tu navegador.<br />
              <span className="text-gray-500 text-xs mt-1 block">
                Instala MetaMask o 0xAddress para continuar.
              </span>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {wallets.map((wallet) => (
              <button
                key={wallet.id}
                onClick={() => onConnect(wallet.id)}
                disabled={isConnecting}
                className="w-full flex items-center gap-4 p-4 border border-[#333] bg-[#111] hover:bg-[#1a1a1a] hover:border-red-900/60 transition-all duration-200 group disabled:opacity-50 disabled:cursor-wait"
              >
                {/* Icono: data URI real (EIP-6963) o emoji fallback */}
                {wallet.icon.startsWith("data:") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={wallet.icon} alt={wallet.name} className="w-8 h-8 rounded-full" />
                ) : (
                  <span className="text-2xl">{wallet.icon}</span>
                )}
                <div className="text-left">
                  <p className="font-bold text-gray-200 group-hover:text-white transition-colors">
                    {wallet.name}
                  </p>
                  <p className="text-xs text-gray-600">Detectada y lista</p>
                </div>
                {isConnecting && (
                  <Loader2 size={18} className="ml-auto text-red-700 animate-spin" />
                )}
              </button>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 border border-red-900 bg-red-950/30 p-3">
            <p className="text-red-500 text-xs italic">
              ✗ El Inquisidor rechazó tu vínculo: {error}
            </p>
          </div>
        )}

        <p className="text-gray-700 text-[10px] mt-6 text-center">
          Tus datos nunca salen de tu wallet. Solo se solicitará firma para el mint.
        </p>
      </div>
    </div>
  );
}
