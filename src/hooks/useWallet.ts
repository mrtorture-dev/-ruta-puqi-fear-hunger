"use client";

import { useState, useEffect, useCallback } from "react";

export interface WalletProvider {
  id: string;
  name: string;
  icon: string;
  provider: EIP1193Provider;
}

export interface EIP1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, handler: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, handler: (...args: unknown[]) => void) => void;
}

// EIP-6963: Cada wallet se anuncia por separado vía eventos
interface EIP6963ProviderInfo {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
}
interface EIP6963ProviderDetail {
  info: EIP6963ProviderInfo;
  provider: EIP1193Provider;
}
interface EIP6963AnnounceProviderEvent extends CustomEvent {
  detail: EIP6963ProviderDetail;
}

declare global {
  interface Window {
    ethereum?: EIP1193Provider & {
      isMetaMask?: boolean;
      providers?: EIP1193Provider[];
    };
  }
}

export function useWallet() {
  const [availableWallets, setAvailableWallets] = useState<WalletProvider[]>([]);
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [connectedWalletId, setConnectedWalletId] = useState<string | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const discovered = new Map<string, WalletProvider>();

    // ── EIP-6963: cada wallet se anuncia por separado ────────────────
    const handleAnnounce = (event: Event) => {
      const e = event as EIP6963AnnounceProviderEvent;
      const { info, provider } = e.detail;
      if (!discovered.has(info.uuid)) {
        discovered.set(info.uuid, {
          id: info.uuid,
          name: info.name,
          icon: info.icon, // Data URI real del logo de la wallet
          provider,
        });
        setAvailableWallets(Array.from(discovered.values()));
      }
    };

    window.addEventListener("eip6963:announceProvider", handleAnnounce);
    // Solicitar: cada wallet instalada responderá con su evento
    window.dispatchEvent(new Event("eip6963:requestProvider"));

    // ── Fallback legacy si ninguna wallet soporta EIP-6963 ───────────
    const fallbackTimer = setTimeout(() => {
      if (discovered.size === 0 && window.ethereum) {
        const eth = window.ethereum;
        const list: EIP1193Provider[] = (eth.providers as EIP1193Provider[] | undefined) ?? [eth as EIP1193Provider];
        list.forEach((p, i) => {
          const isMetaMask = (p as { isMetaMask?: boolean }).isMetaMask;
          const name = isMetaMask ? "MetaMask" : `Wallet ${i + 1}`;
          const icon = isMetaMask ? "🦊" : "🔮";
          if (!discovered.has(`legacy-${i}`)) {
            discovered.set(`legacy-${i}`, { id: `legacy-${i}`, name, icon, provider: p });
          }
        });
        setAvailableWallets(Array.from(discovered.values()));
      }
    }, 300);

    return () => {
      window.removeEventListener("eip6963:announceProvider", handleAnnounce);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const connect = useCallback(async (walletId: string) => {
    const wallet = availableWallets.find(w => w.id === walletId);
    if (!wallet) return;

    setIsConnecting(true);
    setError(null);

    try {
      let accounts = await wallet.provider.request({ method: "eth_accounts" }) as string[];
      if (!accounts || accounts.length === 0) {
        accounts = await wallet.provider.request({ method: "eth_requestAccounts" }) as string[];
      }
      if (!accounts || accounts.length === 0) {
        throw { code: 0, message: "No se encontraron cuentas. Desbloquea la wallet." };
      }

      const chain = await wallet.provider.request({ method: "eth_chainId" }) as string;
      setConnectedAddress(accounts[0]);
      setConnectedWalletId(walletId);
      setChainId(chain);

      wallet.provider.on?.("accountsChanged", (accs: unknown) => {
        const a = accs as string[];
        if (!a || a.length === 0) disconnect();
        else setConnectedAddress(a[0]);
      });
      wallet.provider.on?.("chainChanged", (c: unknown) => setChainId(c as string));

    } catch (err: unknown) {
      let message = "Error al conectar.";
      if (typeof err === "object" && err !== null) {
        const e = err as { code?: number; message?: string };
        if (e.code === 4001) message = "Rechazada. Acepta la solicitud en tu wallet.";
        else if (e.code === -32002) message = "Ya hay una solicitud pendiente. Abre tu wallet.";
        else if (e.message) message = e.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setIsConnecting(false);
    }
  }, [availableWallets]);

  const disconnect = useCallback(() => {
    setConnectedAddress(null);
    setConnectedWalletId(null);
    setChainId(null);
  }, []);

  const shortAddress = connectedAddress
    ? `${connectedAddress.slice(0, 6)}...${connectedAddress.slice(-4)}`
    : null;

  return { availableWallets, connectedAddress, connectedWalletId, shortAddress, chainId, isConnecting, error, connect, disconnect };
}
