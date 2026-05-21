# 🗡️ Ruta de PUCP: Survival

**Ruta de PUCP: Survival** es una aplicación web interactiva que gamifica la evaluación de código en C++, C# y Python. Inspirada en la estética brutalista y oscura de juegos como *Fear and Hunger* y *Dark Souls*, esta plataforma transforma una simple prueba técnica en una experiencia de "supervivencia", añadiendo mecánicas de **Web3 (NFTs)** y un sistema de **"Cordura" (Sanity)**.

[🔗 **Ver Demo en Vivo (Vercel)**](https://ruta-puqi-fear-hunger.vercel.app/)

---

## 🚀 Características Principales

1. **🏰 Estética Oscura y Gamificación Brutalista**
   - Interfaz de usuario inmersiva con temática de calabozo e Inquisición.
   - **Sistema de Cordura:** Inicias con 100% de cordura. Cada intento fallido de código reduce tu cordura. Si llega a 0, sufres un estado de "Mente Rota" (Game Over) con efectos visuales tipo glitch.

2. **⚖️ Evaluador Heurístico Local (Sin IA Externa)**
   - Validación de código mediante *Next.js Route Handlers*.
   - Utiliza expresiones regulares (Regex) y análisis estático determinista para validar C++, C# y Python de manera inmediata, segura y **sin costos de APIs de LLMs**.

3. **🔗 Integración Web3 y Multi-Wallet**
   - Soporte nativo para el estándar **EIP-6963**, lo que previene conflictos de secuestro de inyección de wallets y permite detectar independientemente a MetaMask, Pali Wallet, Brave Wallet, etc.
   - Posibilidad de firmar transacciones ("Proof of Skill") conectando tu billetera Web3.

4. **🏆 Minteo de NFTs Reales (Arbitrum Sepolia)**
   - Si sobrevives al juicio del Inquisidor (pasas el reto), puedes reclamar un trofeo NFT.
   - Contrato ERC-721 desarrollado en **Solidity** y desplegado usando **Hardhat** en la red L2 **Arbitrum Sepolia**.
   - Los trofeos están divididos por lenguaje:
     - 🗡️ **Dominus Memoriae** (C++)
     - 🛡️ **Heres Cathedrae** (C#)
     - 🐍 **Serpentis Rex** (Python)

---

## 🛠️ Stack Tecnológico

- **Frontend:** [Next.js 14+ (App Router)](https://nextjs.org/), React, Tailwind CSS, Lucide Icons, Monaco Editor (para el editor de código).
- **Backend:** Next.js Route Handlers (APIs).
- **Web3:** [ethers.js v6](https://docs.ethers.org/v6/), Hardhat, Solidity, EIP-6963.
- **Red L2:** Arbitrum Sepolia (Testnet).
- **Despliegue:** [Vercel](https://vercel.com).

---

## 💻 Desarrollo Local

### Prerrequisitos
- Node.js >= 20.0.0
- MetaMask (o cualquier wallet compatible con EIP-6963)
- (Opcional) ETH de prueba en Arbitrum Sepolia para el despliegue del contrato.

### Instrucciones

1. **Clonar el repositorio y entrar al directorio**
   ```bash
   git clone https://github.com/tu-usuario/ruta-puqi-fear-hunger.git
   cd ruta-puqi-fear-hunger
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Ejecutar el servidor de desarrollo**
   ```bash
   npm run dev
   ```
   Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

---

## 📜 Estructura del Contrato Inteligente (Hardhat)

El proyecto incluye el código fuente del NFT en la carpeta `/contracts`. Para interactuar con Hardhat:

1. Crea un archivo `.env.local` en la raíz del proyecto y añade tu clave privada:
   ```env
   DEPLOYER_PRIVATE_KEY=tu_clave_privada_aqui
   ```
2. Compila los contratos:
   ```bash
   npx hardhat compile
   ```
3. Despliega en Arbitrum Sepolia:
   ```bash
   npx hardhat run scripts/deploy.ts --network arbitrumSepolia
   ```

---

## 📝 Autores y Contribuciones

Desarrollado como parte de una integración entre educación de programación, gamificación extrema y tecnologías Web3 (Grupo Satohin). 
