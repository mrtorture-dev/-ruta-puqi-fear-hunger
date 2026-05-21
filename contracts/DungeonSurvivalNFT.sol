// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Base64.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract DungeonSurvivalNFT is ERC721, Ownable {
    using Strings for uint256;

    uint256 private _tokenIdCounter;

    // Metadata por token
    struct SurvivorData {
        string language;   // "cpp", "csharp", "python"
        string title;      // "DOMINUS MEMORIAE", etc.
        uint256 timestamp;
        address survivor;
    }

    mapping(uint256 => SurvivorData) public survivors;

    // Cada dirección solo puede mintear 1 NFT por lenguaje
    mapping(address => mapping(string => bool)) public hasMinted;

    event SoulClaimed(address indexed survivor, uint256 tokenId, string language);

    constructor() ERC721("Ruta de PUCP: Survival", "RPUCP") Ownable(msg.sender) {}

    function mint(string calldata language) external {
        require(!hasMinted[msg.sender][language], "Ya reclamaste tu alma para este lenguaje");

        string memory title = _getTitle(language);

        uint256 tokenId = _tokenIdCounter++;
        _safeMint(msg.sender, tokenId);

        survivors[tokenId] = SurvivorData({
            language: language,
            title: title,
            timestamp: block.timestamp,
            survivor: msg.sender
        });

        hasMinted[msg.sender][language] = true;
        emit SoulClaimed(msg.sender, tokenId, language);
    }

    function _getTitle(string calldata lang) internal pure returns (string memory) {
        if (keccak256(bytes(lang)) == keccak256(bytes("cpp")))    return "DOMINUS MEMORIAE";
        if (keccak256(bytes(lang)) == keccak256(bytes("csharp"))) return "HERES CATHEDRAE";
        if (keccak256(bytes(lang)) == keccak256(bytes("python"))) return "SERPENTIS REX";
        return "INCOGNITUS";
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        SurvivorData memory data = survivors[tokenId];

        // NFT image URL: apunta al archivo estático en Vercel
        string memory imageUrl = string(abi.encodePacked(
            "https://ruta-puqi-fear-hunger.vercel.app/nft_",
            data.language,
            ".png"
        ));

        string memory json = Base64.encode(bytes(string(abi.encodePacked(
            '{"name":"', data.title, ' #', tokenId.toString(), '",',
            '"description":"Trofeo de supervivencia de la Mazmorra de PUCP. Conseguido en el Pozo de ', data.language, '.",',
            '"image":"', imageUrl, '",',
            '"attributes":[',
                '{"trait_type":"Language","value":"', data.language, '"},',
                '{"trait_type":"Title","value":"', data.title, '"},',
                '{"trait_type":"Timestamp","value":', data.timestamp.toString(), '}',
            ']}'
        ))));

        return string(abi.encodePacked("data:application/json;base64,", json));
    }

    function totalMinted() external view returns (uint256) {
        return _tokenIdCounter;
    }
}
