"use client";

import { useState, useEffect, use } from "react";
import Editor from "@monaco-editor/react";
import { Activity, Skull, Terminal, Play, ArrowLeft, ChevronDown, ChevronUp, Eye, CheckCircle, XCircle, Loader2, Wallet } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useWallet } from "@/hooks/useWallet";
import WalletModal from "@/components/WalletModal";

interface Challenge {
  story: string;
  task: string;
  guide: string;
  snippet: string;
  initialCode: string;
}

const challenges: Record<string, Challenge> = {
  cpp: {
    story: "Despiertas en una celda fría, encadenado a una pared de piedra húmeda. Un mecanismo arcano de punteros bloquea la puerta de hierro frente a ti. La única salida exige un sacrificio de memoria perfecta.",
    task: "Declara un puntero a entero, asígnale memoria dinámica con el valor 13, y libera la memoria antes de retornar. Un puntero colgante (memory leak) invocará a los espectros.",
    guide: "Utiliza 'new int' para asignar la memoria dinámica en el heap. Usa el operador '*' para desreferenciar el puntero y asignarle el valor maldito de 13. ¡Crucial! Usa 'delete' para liberar el alma (memoria) o sufrirás.",
    snippet: "int* ptr = new int;\n*ptr = 13;\ndelete ptr;",
    initialCode: "// Escribe tu conjuro aquí...\n#include <iostream>\n\nint main() {\n    // Tu destino comienza aquí\n    \n    return 0;\n}"
  },
  csharp: {
    story: "Las estatuas sin rostro de la Catedral del Código te observan fijamente en la oscuridad. Para abrir el altar mayor, debes demostrar tu dominio absoluto sobre el linaje y la herencia.",
    task: "Crea una clase base 'Monstruo' con un método virtual 'Atacar()'. Luego, crea una clase 'Vampiro' que herede de 'Monstruo' y sobrescriba (override) el método de ataque.",
    guide: "Asegúrate de marcar el método en la clase base con 'virtual' para permitir que sea alterado. En la clase hija, usa 'override' para invocar la nueva naturaleza del ataque.",
    snippet: "class Monstruo {\n    public virtual void Atacar() {}\n}\nclass Vampiro : Monstruo {\n    public override void Atacar() {}\n}",
    initialCode: "// Escribe tu conjuro aquí...\nusing System;\n\nclass Program {\n    static void Main() {\n        \n    }\n}"
  },
  python: {
    story: "Te arrastras por el Pozo de las Serpientes. Las criaturas sisean exigiendo orden y estructura estricta. Si tu indentación o tu lógica recursiva falla, caerás al abismo eterno.",
    task: "Escribe una función recursiva 'factorial(n)' que calcule el factorial de un número. Debes incluir obligatoriamente el caso base donde n == 0.",
    guide: "La recursión requiere fe. Una función recursiva se llama a sí misma para resolver problemas más pequeños. El 'caso base' es tu ancla a la realidad: si n es 0, debes retornar 1 para detener la caída infinita.",
    snippet: "def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n-1)",
    initialCode: "# Escribe tu conjuro aquí...\ndef calcular_factorial(n):\n    # Reemplaza 'pass' con tu lógica\n    pass\n\nprint(calcular_factorial(5))"
  }
};

export default function Dungeon({ params }: { params: Promise<{ lang: string }> }) {
  const resolvedParams = use(params);
  const lang = resolvedParams.lang;
  
  const challenge = challenges[lang] || challenges["cpp"];
  
  const [code, setCode] = useState<string>(challenge.initialCode);
  const [sanity, setSanity] = useState<number>(100);
  const [showPortrait, setShowPortrait] = useState<boolean>(true);
  const [showDebugger, setShowDebugger] = useState<boolean>(false);
  const [lineStatuses, setLineStatuses] = useState<Record<number, 'checking' | 'correct' | 'error'>>({});
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [verdict, setVerdict] = useState<{ success: boolean; message: string } | null>(null);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [isMinting, setIsMinting] = useState(false);
  const [mintTxHash, setMintTxHash] = useState<string | null>(null);
  const [mintIsOnChain, setMintIsOnChain] = useState(false);

  const nftImages: Record<string, string> = {
    cpp: '/nft_cpp.png',
    csharp: '/nft_csharp.png',
    python: '/nft_python.png',
  };
  const nftNames: Record<string, string> = {
    cpp: 'DOMINUS MEMORIAE',
    csharp: 'HERES CATHEDRAE',
    python: 'SERPENTIS REX',
  };

  const { availableWallets, connectedAddress, shortAddress, chainId, isConnecting, error: walletError, connect, disconnect } = useWallet();

  // Dirección del contrato desplegado en Arbitrum Sepolia
  const CONTRACT_ADDRESS: string = "0x914C7EE12201DB7198Dc6D11AdF7f3F3839cF56B";
  const CONTRACT_ABI = [
    "function mint(string calldata language) external",
    "function hasMinted(address, string) external view returns (bool)",
    "function survivors(uint256) external view returns (string language, string title, uint256 timestamp, address survivor)",
    "function totalMinted() external view returns (uint256)"
  ];

  const CHAIN_NAMES: Record<string, string> = {
    "0x1": "Ethereum Mainnet",
    "0xa4b1": "Arbitrum One",
    "0x66eee": "Arbitrum Sepolia ✓",
    "0x89": "Polygon",
    "0xaa36a7": "Ethereum Sepolia",
  };
  const currentChain = chainId ? (CHAIN_NAMES[chainId] ?? `Chain ${parseInt(chainId, 16)}`) : null;
  const isCorrectChain = chainId === "0x66eee"; // Arbitrum Sepolia

  const handleMint = async () => {
    if (!connectedAddress || isMinting) return;
    setIsMinting(true);
    try {
      const wallet = availableWallets.find(w => w.id !== undefined);
      if (!wallet) throw new Error('No wallet');

      // Si el contrato aún no está desplegado, usar firma como demo
      if (CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
        const message = `RUTA DE PUCP: SURVIVAL\nNFT: ${nftNames[lang] || lang}\nAddress: ${connectedAddress}\nTimestamp: ${Date.now()}`;
        const sig = await wallet.provider.request({
          method: 'personal_sign',
          params: [message, connectedAddress]
        }) as string;
        setMintTxHash(sig.slice(0, 20) + '...(demo)');
        setMintIsOnChain(false);
        return;
      }

      const { BrowserProvider, Contract } = await import('ethers');
      const provider = new BrowserProvider(wallet.provider as any);
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      // Obtener datos de gas sugeridos para evitar el error "max fee per gas less than block base fee"
      const feeData = await provider.getFeeData();
      
      // Ajustar manualmente para ser más agresivo (20% extra sobre el base fee)
      // En Arbitrum, a veces el RPC de la wallet se queda atrás del base fee real del bloque
      const tx = await contract.mint(lang, {
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas,
        maxFeePerGas: feeData.maxFeePerGas ? (feeData.maxFeePerGas * BigInt(120) / BigInt(100)) : undefined,
      });
      
      const receipt = await tx.wait();
      setMintTxHash(receipt.hash);
      setMintIsOnChain(true);
    } catch (err: unknown) {
      const e = err as { code?: number; message?: string };
      if (e.code !== 4001) alert(`Error al mintear: ${e.message || 'Desconocido'}`);
    } finally {
      setIsMinting(false);
    }
  };

  const isGameOver = sanity <= 0;

  useEffect(() => {
    setCode(challenge.initialCode);
    setSanity(100);
    setLineStatuses({});
  }, [lang, challenge.initialCode]);

  const handleEditorChange = (value: string | undefined) => {
    if (value) {
      setCode(value);
      // Opcional: limpiar estados de líneas modificadas
    }
  };

  const handleExecute = async () => {
    if (isGameOver || isEvaluating) return;
    setIsEvaluating(true);
    setVerdict(null);
    try {
      const res = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, code })
      });
      const data = await res.json();
      setSanity(prev => Math.max(0, prev - (data.sanityDamage || 0)));
      setVerdict({ success: data.success, message: data.message });
      if (!data.success) {
        const audio = document.getElementById('glitch-sound') as HTMLAudioElement;
        if (audio && data.sanityDamage >= 50) { audio.currentTime = 0; audio.play().catch(() => {}); }
      }
    } catch {
      setVerdict({ success: false, message: "La conexión con el Inquisidor fue interrumpida por fuerzas oscuras." });
    } finally {
      setIsEvaluating(false);
    }
  };

  const validateLine = (index: number, lineText: string) => {
    if (isGameOver || lineText.trim() === '') return;
    
    // Marcar como chequeando
    setLineStatuses(prev => ({ ...prev, [index]: 'checking' }));
    
    setTimeout(() => {
      // MOCK LÓGICO MEJORADO (Sin aleatoriedad molesta):
      const text = lineText.trim();
      let isError = false;
      
      if (text.length < 2 && text !== '}') {
        isError = true;
      } else if (text === 'pass' || text.includes('error')) {
        isError = true;
      }
      
      setLineStatuses(prev => ({ ...prev, [index]: isError ? 'error' : 'correct' }));
      
      if (isError) {
        // El inquisidor te castiga por equivocarte
        setSanity(prev => Math.max(0, prev - 15));
      }
    }, 1200);
  };

  const monacoLang = lang === "cpp" ? "cpp" : lang === "csharp" ? "csharp" : "python";
  const displayLang = lang === "cpp" ? "C++" : lang === "csharp" ? "C#" : "Python";

  const getSprite = () => {
    if (sanity > 60) return "/sprites/sanity_high.png";
    if (sanity > 20) return "/sprites/sanity_med.png";
    return "/sprites/sanity_low.png";
  };

  const codeLines = code.split('\n');

  return (
    <main 
      className={`flex h-screen w-full bg-[#0a0a0a] text-[#d4c4a8] font-mono overflow-hidden relative ${isGameOver ? 'animate-pulse' : ''}`}
      style={isGameOver ? { filter: 'invert(1) hue-rotate(90deg) contrast(150%) saturate(200%)' } : {}}
    >
      <audio id="glitch-sound" src="/gameover.mp3" preload="auto" />
      
      {/* Wallet Modal */}
      {showWalletModal && (
        <WalletModal
          wallets={availableWallets}
          isConnecting={isConnecting}
          error={walletError}
          onConnect={async (id) => { await connect(id); setShowWalletModal(false); }}
          onClose={() => setShowWalletModal(false)}
        />
      )}
      
      {/* Game Over Overlay */}
      {isGameOver && (
        <div 
          onClick={() => {
            setSanity(100);
            const audio = document.getElementById('glitch-sound') as HTMLAudioElement;
            if (audio) {
              audio.pause();
              audio.currentTime = 0;
            }
          }}
          className="absolute inset-0 z-50 flex flex-col items-center justify-center mix-blend-difference bg-red-900/20 cursor-pointer"
        >
          <h1 className="text-9xl font-black text-red-600 tracking-tighter opacity-100 rotate-6 uppercase animate-bounce" style={{ textShadow: "10px 10px 0px #000" }}>
            GAME OVER
          </h1>
          <p className="mt-8 text-2xl font-bold text-white tracking-widest animate-pulse">
            HAZ CLIC PARA REVIVIR
          </p>
        </div>
      )}

      {/* LEFT PANEL: Narrative & Status */}
      <section className="w-[40%] border-r border-[#333] flex flex-col relative bg-[#121212] overflow-hidden">
        {/* Status Bar */}
        <div className="flex items-center justify-between p-4 border-b border-[#333] bg-[#0d0d0d] z-10 shrink-0">
          <div className="flex items-center gap-2 text-red-700">
            <Activity size={20} className={isGameOver ? "animate-ping" : ""} />
            <span className="font-bold tracking-widest text-sm">CORDURA</span>
          </div>
          <div className="w-1/2 bg-[#1f1f1f] h-4 border border-[#333]">
            <div 
              className="h-full bg-red-800 transition-all duration-500 ease-in-out" 
              style={{ width: `${sanity}%` }} 
            />
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-64 custom-scrollbar">
          
          {/* Narrative Box */}
          <div className="p-6">
            <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-white mb-6 text-xs uppercase transition-colors relative z-50">
              <ArrowLeft size={14} /> Volver a la encrucijada
            </Link>
            
            <h1 className="text-3xl font-bold mb-6 text-red-800 tracking-tighter uppercase flex items-center gap-2">
              <Skull className="text-red-900" />
              Mazmorra {displayLang}
            </h1>
            
            <div className="space-y-6 text-sm leading-relaxed text-[#c2b299]">
              <p className="text-base text-gray-300">{challenge.story}</p>
              
              <div className="border-l-4 border-red-900 pl-4 py-2 bg-[#1a1a1a]">
                <h3 className="text-red-700 text-xs font-bold uppercase mb-2">La Prueba (Misión)</h3>
                <p className="italic text-[#d4c4a8]">{challenge.task}</p>
              </div>

              <div className="bg-[#111] border border-[#333] p-4 rounded-sm">
                <h3 className="text-gray-500 text-xs font-bold uppercase mb-2 flex items-center gap-2">
                  <Eye size={14} /> Guía del Inquisidor
                </h3>
                <p className="text-gray-400 mb-4">{challenge.guide}</p>
                <div className="bg-black p-3 rounded-sm border border-[#222]">
                  <p className="text-xs text-gray-600 mb-1 uppercase">Grimorio (Ejemplo esperado)</p>
                  <pre className="text-green-800/70 font-mono text-xs whitespace-pre-wrap">{challenge.snippet}</pre>
                </div>
              </div>
            </div>
          </div>

          {/* Debugger Section */}
          <div className="border-t border-[#333] bg-[#0d0d0d]">
            <button 
              onClick={() => setShowDebugger(!showDebugger)}
              className="w-full flex items-center justify-between p-4 text-xs uppercase font-bold text-red-800 hover:bg-[#1a1111] transition-colors border-b border-[#333]"
            >
              <div className="flex items-center gap-2">
                <Eye size={16} />
                <span>Ojo del Inquisidor (Debugger por Línea)</span>
              </div>
              {showDebugger ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {showDebugger && (
              <div className="p-4 bg-black min-h-[200px]">
                <p className="text-xs text-gray-600 mb-4 italic">
                  * Haz clic en una línea de tu código para someterla al juicio del Inquisidor. Los errores drenarán tu cordura.
                </p>
                <div className="space-y-1 font-mono text-xs">
                  {codeLines.map((line, idx) => {
                    const status = lineStatuses[idx];
                    return (
                      <div 
                        key={idx} 
                        onClick={() => validateLine(idx, line)}
                        className={`group flex items-start gap-3 p-1.5 rounded transition-colors cursor-pointer border border-transparent
                          ${line.trim() === '' ? 'opacity-30 cursor-default' : 'hover:border-[#333] hover:bg-[#111]'}
                          ${status === 'error' ? 'bg-red-950/30 border-red-900/50' : ''}
                          ${status === 'correct' ? 'bg-green-950/30 border-green-900/50' : ''}
                        `}
                      >
                        <span className="text-gray-600 select-none w-6 text-right shrink-0">{idx + 1}</span>
                        <div className="flex-1 truncate text-gray-300">
                          {line || '\u00A0'}
                        </div>
                        <div className="shrink-0 w-5">
                          {status === 'checking' && <Loader2 size={14} className="text-gray-400 animate-spin" />}
                          {status === 'correct' && <CheckCircle size={14} className="text-green-700" />}
                          {status === 'error' && <XCircle size={14} className="text-red-600 animate-pulse" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Portrait / Sprite Section (Collapsible) */}
        <div className="absolute bottom-0 left-0 w-full bg-[#0a0a0a] border-t border-[#333] transition-all duration-300 z-20">
          <button 
            onClick={() => setShowPortrait(!showPortrait)}
            className="w-full flex items-center justify-between p-2 text-xs uppercase font-bold text-gray-500 hover:text-gray-300 hover:bg-[#111]"
          >
            <span>Estado Mental</span>
            {showPortrait ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
          
          {showPortrait && (
            <div className="p-4 flex justify-center bg-[#050505]">
              <div className={`relative w-48 h-48 border-2 border-[#222] rounded-md overflow-hidden transition-all duration-1000 ${sanity <= 20 ? 'animate-pulse border-red-900' : ''}`}>
                <Image 
                  src={getSprite()} 
                  alt="Character State" 
                  fill
                  className={`object-cover ${isGameOver ? 'grayscale contrast-200' : ''}`}
                  sizes="192px"
                />
                <div className="absolute bottom-0 w-full bg-black/60 p-1 text-center text-[10px] text-gray-400 uppercase tracking-widest">
                  {sanity > 60 ? "Concentrado" : sanity > 20 ? "Paranoico" : sanity > 0 ? "Al Borde del Abismo" : "DEMENTE"}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* RIGHT PANEL: Code Editor */}
      <section className="w-[60%] flex flex-col bg-[#1e1e1e] relative z-10">
        {/* Toolbar */}
        <div className="flex items-center justify-between p-3 border-b border-[#333] bg-[#141414]">
          <div className="flex items-center gap-2 text-gray-400">
            <Terminal size={18} />
            <span className="text-sm font-bold uppercase">{displayLang} Runtime</span>
          </div>
          
          <button 
            onClick={handleExecute}
            disabled={isGameOver || isEvaluating}
            className={`flex items-center gap-2 px-6 py-2 rounded-sm text-sm font-bold tracking-wider transition-colors ${
              isGameOver 
                ? 'bg-black text-red-700 border border-red-700 cursor-not-allowed animate-pulse' 
                : isEvaluating
                ? 'bg-red-950 text-red-400 border border-red-800 cursor-wait'
                : 'bg-red-900 hover:bg-red-800 text-white'
            }`}
          >
            {isGameOver ? <Skull size={16} /> : isEvaluating ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
            {isGameOver ? 'MENTE ROTA' : isEvaluating ? 'EL INQUISIDOR JUZGA...' : 'OFRECER CÓDIGO'}
          </button>
        </div>

        {/* Verdict Panel */}
        {verdict && (
          <div className={`border-b text-sm font-mono transition-all ${
            verdict.success 
              ? 'bg-green-950/40 border-green-900'
              : 'bg-red-950/40 border-red-900'
          }`}>
            <div className={`p-3 flex items-start gap-3 ${verdict.success ? 'text-green-400' : 'text-red-400'}`}>
              <span className="text-lg mt-0.5">{verdict.success ? '✓' : '✗'}</span>
              <p className="leading-relaxed italic">{verdict.message}</p>
            </div>

            {/* NFT Claim Section - only on success */}
            {verdict.success && (
              <div className="border-t border-green-900/40 bg-black/40">
                {/* NFT Preview */}
                <div className="flex items-center gap-4 p-4">
                  <div className="relative w-16 h-16 shrink-0 border border-green-900/60 overflow-hidden">
                    <Image src={nftImages[lang] || '/nft_cpp.png'} alt="NFT Trophy" fill className="object-cover" sizes="64px" />
                  </div>
                  <div>
                    <p className="text-green-500 text-xs font-bold tracking-widest uppercase">{nftNames[lang] || 'SURVIVOR'}</p>
                    <p className="text-gray-600 text-[10px] mt-0.5">NFT de Supervivencia · Ruta de PUCP</p>
                  </div>
                </div>

                {mintTxHash ? (
                  /* ✅ Mint exitoso */
                  <div className="px-4 pb-4 space-y-2">
                    <p className="text-green-500 text-xs font-bold">✦ ¡ALMA RECLAMADA!</p>
                    {mintIsOnChain ? (
                      <>
                        <p className="text-green-700 text-[10px]">Tu NFT fue minteado on-chain en Arbitrum Sepolia.</p>
                        <a
                          href={`https://sepolia.arbiscan.io/tx/${mintTxHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-800 text-[10px] font-mono underline hover:text-green-600 break-all block"
                        >
                          Ver transacción en Arbiscan →
                        </a>
                      </>
                    ) : (
                      <>
                        <p className="text-gray-500 text-[10px] italic">
                          Firma demo guardada. Para mintear un NFT real on-chain despliega el contrato en Arbitrum Sepolia.
                        </p>
                        <p className="text-gray-700 text-[10px] font-mono break-all">{mintTxHash}</p>
                      </>
                    )}
                  </div>
                ) : connectedAddress ? (
                  /* Wallet conectada → botón mint */
                  <div className="px-4 pb-4 space-y-3">
                    {/* Red actual */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wallet size={13} className="text-green-700" />
                        <span className="text-green-600 text-xs">{shortAddress}</span>
                        <button onClick={disconnect} className="text-gray-700 hover:text-gray-400 text-[10px] ml-1 underline">desconectar</button>
                      </div>
                      <div className={`flex items-center gap-1.5 text-[10px] px-2 py-0.5 border ${
                        isCorrectChain ? 'border-green-900 text-green-700' : 'border-yellow-900 text-yellow-700'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isCorrectChain ? 'bg-green-600' : 'bg-yellow-600'}`} />
                        {currentChain || 'Cargando red...'}
                      </div>
                    </div>
                    {/* Warning si no está en Ethereum Sepolia */}
                    {!isCorrectChain && (
                      <div className="space-y-2">
                        <p className="text-yellow-700 text-[10px] italic">
                          ⚠ Estás en: <strong>{currentChain || 'red desconocida'}</strong>. El mint real requiere Ethereum Sepolia.
                        </p>
                        <button
                          onClick={async () => {
                            const wallet = availableWallets.find(w => w.id !== undefined);
                            if (!wallet) return;
                            try {
                              // Primero intentar cambiar a la red si ya existe en MetaMask
                              await wallet.provider.request({
                                method: 'wallet_switchEthereumChain',
                                params: [{ chainId: '0xaa36a7' }]
                              });
                            } catch (switchError: unknown) {
                              const e = switchError as { code?: number };
                              // Error 4902 = la red no existe en MetaMask, entonces la añadimos
                              if (e.code === 4902) {
                                await wallet.provider.request({
                                  method: 'wallet_addEthereumChain',
                                  params: [{
                                    chainId: '0xaa36a7',
                                    chainName: 'Ethereum Sepolia',
                                    nativeCurrency: { name: 'Sepolia ETH', symbol: 'ETH', decimals: 18 },
                                    rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
                                    blockExplorerUrls: ['https://sepolia.etherscan.io']
                                  }]
                                });
                              }
                            }
                          }}
                          className="w-full text-[10px] py-1.5 border border-yellow-900 text-yellow-700 hover:bg-yellow-900/20 transition-colors font-bold tracking-wider"
                        >
                          + AÑADIR ETHEREUM SEPOLIA A METAMASK
                        </button>
                      </div>
                    )}
                    <button
                      onClick={handleMint}
                      disabled={isMinting}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-900 hover:bg-green-800 disabled:opacity-60 text-white text-xs font-bold tracking-wider transition-colors"
                    >
                      {isMinting ? <Loader2 size={13} className="animate-spin" /> : '✦'}
                      {isMinting ? 'FORJANDO ALMA...' : 'MINT NFT — RECLAMAR ALMA'}
                    </button>
                  </div>
                ) : (
                  /* Sin wallet → conectar */
                  <div className="px-4 pb-4 flex items-center justify-between gap-4">
                    <p className="text-green-800 text-xs italic">Vincula tu wallet para reclamar tu trofeo.</p>
                    <button
                      onClick={() => setShowWalletModal(true)}
                      className="shrink-0 flex items-center gap-2 px-4 py-1.5 border border-green-800 text-green-600 hover:bg-green-900/30 text-xs font-bold tracking-wider transition-colors"
                    >
                      <Wallet size={13} /> VINCULAR ALMA
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Monaco Editor */}
        <div className="flex-1">
          <Editor
            height="100%"
            language={monacoLang}
            theme="vs-dark"
            value={code}
            onChange={handleEditorChange}
            options={{
              minimap: { enabled: false },
              fontSize: 15,
              fontFamily: 'Consolas, monospace',
              padding: { top: 20 },
              scrollBeyondLastLine: false,
              smoothScrolling: true,
              readOnly: isGameOver,
              wordWrap: 'on'
            }}
          />
        </div>
      </section>
    </main>
  );
}
