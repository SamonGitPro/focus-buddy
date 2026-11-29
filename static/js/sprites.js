(() => {
  "use strict";

  const CREATURE_SVGS = {
    snail: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <defs>
          <linearGradient id="snailShell" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#b45309"/>
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="67" rx="24" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Body -->
        <path d="M16 58 Q18 48 34 50 L58 50 Q66 50 67 43 Q69 36 62 36 Q56 36 55 44 L50 58 Q30 62 16 58 Z" fill="#a7f3d0"/>
        <path d="M22 57 Q36 59 54 57" stroke="#6ee7b7" stroke-width="2" fill="none" stroke-linecap="round"/>
        <!-- Eye stalks & eyes -->
        <line x1="60" y1="37" x2="58" y2="27" stroke="#6ee7b7" stroke-width="3" stroke-linecap="round"/>
        <line x1="65" y1="38" x2="67" y2="28" stroke="#6ee7b7" stroke-width="3" stroke-linecap="round"/>
        <circle cx="58" cy="25" r="4" fill="#ffffff"/>
        <circle cx="67" cy="26" r="4" fill="#ffffff"/>
        <circle cx="58.8" cy="25" r="2" fill="#0f172a"/>
        <circle cx="67.8" cy="26" r="2" fill="#0f172a"/>
        <!-- Tiny spectacles -->
        <circle cx="58" cy="25" r="5" fill="none" stroke="#fbbf24" stroke-width="1.3"/>
        <circle cx="67" cy="26" r="5" fill="none" stroke="#fbbf24" stroke-width="1.3"/>
        <line x1="62.5" y1="25.5" x2="62.5" y2="25.5" stroke="#fbbf24" stroke-width="1.4"/>
        <!-- Smile & blush -->
        <circle cx="63" cy="43" r="2.2" fill="#fb7185" opacity="0.65"/>
        <!-- Shell -->
        <circle cx="35" cy="41" r="18" fill="url(#snailShell)" stroke="#78350f" stroke-width="2"/>
        <path d="M35 41 m-11 0 a11 11 0 1 0 22 0 a7 7 0 1 0 -14 0 a3.5 3.5 0 1 0 7 0" fill="none" stroke="#fef3c7" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>
        <circle cx="28" cy="31" r="2.5" fill="#fef3c7" opacity="0.7"/>
      </svg>`,

    frog: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <ellipse cx="40" cy="67" rx="23" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Feet -->
        <ellipse cx="25" cy="62" rx="8" ry="4" fill="#059669"/>
        <ellipse cx="55" cy="62" rx="8" ry="4" fill="#059669"/>
        <!-- Body -->
        <ellipse cx="40" cy="49" rx="22" ry="16" fill="#10b981" stroke="#065f46" stroke-width="2"/>
        <ellipse cx="40" cy="53" rx="14" ry="10" fill="#a7f3d0"/>
        <!-- Head bumps / Eyes -->
        <circle cx="27" cy="30" r="9" fill="#10b981" stroke="#065f46" stroke-width="2"/>
        <circle cx="53" cy="30" r="9" fill="#10b981" stroke="#065f46" stroke-width="2"/>
        <circle cx="27" cy="30" r="5.5" fill="#ffffff"/>
        <circle cx="53" cy="30" r="5.5" fill="#ffffff"/>
        <circle cx="28" cy="30" r="3" fill="#0f172a"/>
        <circle cx="54" cy="30" r="3" fill="#0f172a"/>
        <circle cx="26.8" cy="28.5" r="1.2" fill="#ffffff"/>
        <circle cx="52.8" cy="28.5" r="1.2" fill="#ffffff"/>
        <!-- Study headband -->
        <path d="M29 36 Q40 32 51 36" stroke="#fbbf24" stroke-width="3" fill="none" stroke-linecap="round"/>
        <!-- Blush & smile -->
        <circle cx="23" cy="43" r="3.2" fill="#fb7185" opacity="0.55"/>
        <circle cx="57" cy="43" r="3.2" fill="#fb7185" opacity="0.55"/>
        <path d="M33 42 Q40 48 47 42" stroke="#064e3b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      </svg>`,

    hamster: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <ellipse cx="40" cy="67" rx="21" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Ears -->
        <circle cx="23" cy="24" r="7" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
        <circle cx="23" cy="24" r="3.5" fill="#fda4af"/>
        <circle cx="57" cy="24" r="7" fill="#f59e0b" stroke="#92400e" stroke-width="2"/>
        <circle cx="57" cy="24" r="3.5" fill="#fda4af"/>
        <!-- Chubby Body -->
        <ellipse cx="40" cy="45" rx="23" ry="21" fill="#fde68a" stroke="#92400e" stroke-width="2"/>
        <path d="M22 30 Q40 19 58 30 Q52 22 40 22 Q28 22 22 30 Z" fill="#f59e0b"/>
        <ellipse cx="40" cy="52" rx="15" ry="12" fill="#fffbeb"/>
        <!-- Eyes -->
        <circle cx="31" cy="39" r="3.5" fill="#0f172a"/>
        <circle cx="49" cy="39" r="3.5" fill="#0f172a"/>
        <circle cx="30" cy="37.8" r="1.3" fill="#ffffff"/>
        <circle cx="48" cy="37.8" r="1.3" fill="#ffffff"/>
        <!-- Rosy pouches -->
        <ellipse cx="24" cy="45" rx="4.5" ry="3.2" fill="#fb7185" opacity="0.55"/>
        <ellipse cx="56" cy="45" rx="4.5" ry="3.2" fill="#fb7185" opacity="0.55"/>
        <!-- Nose & whiskers -->
        <polygon points="38,43 42,43 40,46" fill="#f43f5e"/>
        <path d="M36 47 Q40 50 44 47" stroke="#78350f" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <!-- Mini notepad in paws -->
        <rect x="33" y="51" width="14" height="10" rx="2" fill="#38bdf8" stroke="#0369a1" stroke-width="1.5"/>
        <line x1="36" y1="55" x2="44" y2="55" stroke="#e0f2fe" stroke-width="1.5"/>
        <line x1="36" y1="58" x2="42" y2="58" stroke="#e0f2fe" stroke-width="1.5"/>
      </svg>`,

    fox: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <ellipse cx="40" cy="68" rx="24" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Fluffy Tail -->
        <path d="M55 56 Q74 52 70 36 Q62 34 56 46 Z" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/>
        <path d="M64 41 Q70 37 70 43 Q66 47 62 45 Z" fill="#fff7ed"/>
        <!-- Body -->
        <ellipse cx="40" cy="54" rx="16" ry="13" fill="#f97316" stroke="#7c2d12" stroke-width="2"/>
        <ellipse cx="40" cy="56" rx="9" ry="9" fill="#ffedd5"/>
        <!-- Ears -->
        <polygon points="21,34 19,14 33,24" fill="#ea580c" stroke="#7c2d12" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="22,29 21,19 29,25" fill="#1e293b"/>
        <polygon points="59,34 61,14 47,24" fill="#ea580c" stroke="#7c2d12" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="58,29 59,19 51,25" fill="#1e293b"/>
        <!-- Head -->
        <ellipse cx="40" cy="34" rx="19" ry="14" fill="#f97316" stroke="#7c2d12" stroke-width="2"/>
        <path d="M22 36 Q40 48 58 36 Q52 47 40 48 Q28 47 22 36 Z" fill="#fff7ed"/>
        <!-- Cozy emerald scholar scarf -->
        <path d="M26 47 Q40 53 54 47 L52 53 Q40 58 28 53 Z" fill="#10b981" stroke="#065f46" stroke-width="1.5"/>
        <!-- Eyes & glasses -->
        <circle cx="32" cy="33" r="3.2" fill="#0f172a"/>
        <circle cx="48" cy="33" r="3.2" fill="#0f172a"/>
        <circle cx="31" cy="31.8" r="1.1" fill="#ffffff"/>
        <circle cx="47" cy="31.8" r="1.1" fill="#ffffff"/>
        <circle cx="32" cy="33" r="5.5" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
        <circle cx="48" cy="33" r="5.5" fill="none" stroke="#fbbf24" stroke-width="1.5"/>
        <line x1="37.5" y1="33" x2="42.5" y2="33" stroke="#fbbf24" stroke-width="1.5"/>
        <circle cx="40" cy="40" r="2.6" fill="#0f172a"/>
      </svg>`,

    owl: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <ellipse cx="40" cy="68" rx="21" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Body -->
        <ellipse cx="40" cy="45" rx="20" ry="22" fill="#6366f1" stroke="#312e81" stroke-width="2"/>
        <!-- Wings -->
        <path d="M20 40 Q13 52 23 60 Q26 51 24 41 Z" fill="#4f46e5" stroke="#312e81" stroke-width="1.8"/>
        <path d="M60 40 Q67 52 57 60 Q54 51 56 41 Z" fill="#4f46e5" stroke="#312e81" stroke-width="1.8"/>
        <!-- Belly feathers -->
        <ellipse cx="40" cy="52" rx="12" ry="12" fill="#e0e7ff"/>
        <path d="M34 48 Q36 51 38 48 M42 48 Q44 51 46 48 M38 54 Q40 57 42 54" stroke="#818cf8" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <!-- Ear tufts -->
        <polygon points="23,27 18,16 30,22" fill="#4338ca" stroke="#312e81" stroke-width="1.8" stroke-linejoin="round"/>
        <polygon points="57,27 62,16 50,22" fill="#4338ca" stroke="#312e81" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Big owl eyes + scholar spectacles -->
        <circle cx="32" cy="33" r="8" fill="#fef3c7" stroke="#fbbf24" stroke-width="2"/>
        <circle cx="48" cy="33" r="8" fill="#fef3c7" stroke="#fbbf24" stroke-width="2"/>
        <circle cx="32" cy="33" r="4" fill="#0f172a"/>
        <circle cx="48" cy="33" r="4" fill="#0f172a"/>
        <circle cx="30.8" cy="31.5" r="1.4" fill="#ffffff"/>
        <circle cx="46.8" cy="31.5" r="1.4" fill="#ffffff"/>
        <!-- Beak -->
        <polygon points="37,37 43,37 40,43" fill="#fbbf24" stroke="#b45309" stroke-width="1.2" stroke-linejoin="round"/>
        <!-- Tiny graduation cap -->
        <polygon points="40,11 54,16 40,21 26,16" fill="#1e293b" stroke="#fbbf24" stroke-width="1.3"/>
        <line x1="52" y1="17" x2="53" y2="24" stroke="#fbbf24" stroke-width="1.6"/>
      </svg>`,

    red_panda: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <ellipse cx="40" cy="68" rx="24" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Striped Tail -->
        <path d="M54 57 Q74 55 71 38 Q63 36 55 48 Z" fill="#c2410c" stroke="#7c2d12" stroke-width="2"/>
        <path d="M62 46 Q67 45 69 49" stroke="#431407" stroke-width="3" fill="none"/>
        <path d="M66 40 Q70 39 71 42" stroke="#431407" stroke-width="3" fill="none"/>
        <!-- Body -->
        <ellipse cx="40" cy="54" rx="16" ry="13" fill="#431407" stroke="#290f07" stroke-width="2"/>
        <ellipse cx="40" cy="54" rx="10" ry="8" fill="#ea580c"/>
        <!-- Ears -->
        <circle cx="23" cy="24" r="7" fill="#fff7ed" stroke="#9a3412" stroke-width="2"/>
        <circle cx="57" cy="24" r="7" fill="#fff7ed" stroke="#9a3412" stroke-width="2"/>
        <!-- Head -->
        <ellipse cx="40" cy="35" rx="19" ry="15" fill="#ea580c" stroke="#7c2d12" stroke-width="2"/>
        <!-- Cream mask -->
        <ellipse cx="30" cy="30" rx="4" ry="2.6" fill="#fff7ed"/>
        <ellipse cx="50" cy="30" rx="4" ry="2.6" fill="#fff7ed"/>
        <ellipse cx="40" cy="41" rx="9" ry="6" fill="#fff7ed"/>
        <path d="M27 39 Q29 44 33 43" stroke="#7c2d12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M53 39 Q51 44 47 43" stroke="#7c2d12" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <!-- Eyes & nose -->
        <circle cx="32" cy="35" r="3" fill="#0f172a"/>
        <circle cx="48" cy="35" r="3" fill="#0f172a"/>
        <circle cx="31" cy="33.8" r="1.1" fill="#ffffff"/>
        <circle cx="47" cy="33.8" r="1.1" fill="#ffffff"/>
        <circle cx="40" cy="39.5" r="2.4" fill="#0f172a"/>
        <path d="M37 43 Q40 45.5 43 43" stroke="#0f172a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      </svg>`,

    dragon: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <defs>
          <linearGradient id="dragonBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#34d399"/>
            <stop offset="100%" stop-color="#059669"/>
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="68" rx="24" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Wings -->
        <path d="M24 44 L10 28 L16 45 L11 50 L24 52 Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M56 44 L70 28 L64 45 L69 50 L56 52 Z" fill="#f59e0b" stroke="#78350f" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Tail with flame -->
        <path d="M54 58 Q68 58 70 48" stroke="#059669" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M70 48 Q75 41 69 37 Q66 42 68 47 Z" fill="#fbbf24"/>
        <!-- Body -->
        <ellipse cx="40" cy="52" rx="16" ry="14" fill="url(#dragonBody)" stroke="#065f46" stroke-width="2"/>
        <ellipse cx="40" cy="54" rx="9" ry="10" fill="#fde68a"/>
        <!-- Horns -->
        <polygon points="27,23 21,11 33,19" fill="#fbbf24" stroke="#92400e" stroke-width="1.6" stroke-linejoin="round"/>
        <polygon points="53,23 59,11 47,19" fill="#fbbf24" stroke="#92400e" stroke-width="1.6" stroke-linejoin="round"/>
        <!-- Head -->
        <ellipse cx="40" cy="31" rx="17" ry="13" fill="url(#dragonBody)" stroke="#065f46" stroke-width="2"/>
        <!-- Eyes -->
        <circle cx="33" cy="30" r="3.4" fill="#fef3c7"/>
        <circle cx="47" cy="30" r="3.4" fill="#fef3c7"/>
        <circle cx="33" cy="30" r="1.9" fill="#0f172a"/>
        <circle cx="47" cy="30" r="1.9" fill="#0f172a"/>
        <path d="M35 37 Q40 40 45 37" stroke="#064e3b" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <circle cx="37" cy="35" r="1" fill="#064e3b"/>
        <circle cx="43" cy="35" r="1" fill="#064e3b"/>
      </svg>`,

    phoenix: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature" aria-hidden="true">
        <defs>
          <linearGradient id="phoenixFlame" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#ef4444"/>
            <stop offset="55%" stop-color="#f97316"/>
            <stop offset="100%" stop-color="#fde047"/>
          </linearGradient>
        </defs>
        <ellipse cx="40" cy="68" rx="22" ry="5" fill="rgba(0,0,0,0.28)"/>
        <!-- Radiant Flame Wings -->
        <path d="M25 46 Q8 32 14 20 Q22 30 28 38 Z" fill="url(#phoenixFlame)" stroke="#9a3412" stroke-width="1.6"/>
        <path d="M55 46 Q72 32 66 20 Q58 30 52 38 Z" fill="url(#phoenixFlame)" stroke="#9a3412" stroke-width="1.6"/>
        <!-- Tail Plumes -->
        <path d="M33 60 Q28 70 36 68 Q40 73 44 68 Q52 70 47 60 Z" fill="url(#phoenixFlame)"/>
        <!-- Crest -->
        <path d="M36 20 Q40 6 44 20 L48 14 Q47 22 40 24 Q33 22 32 14 Z" fill="#fde047" stroke="#ea580c" stroke-width="1.4"/>
        <!-- Body & Head -->
        <ellipse cx="40" cy="49" rx="15" ry="15" fill="url(#phoenixFlame)" stroke="#9a3412" stroke-width="2"/>
        <ellipse cx="40" cy="51" rx="9" ry="9" fill="#fef08a"/>
        <circle cx="40" cy="31" r="13" fill="url(#phoenixFlame)" stroke="#9a3412" stroke-width="2"/>
        <!-- Eyes & Beak -->
        <circle cx="35" cy="30" r="2.8" fill="#0f172a"/>
        <circle cx="45" cy="30" r="2.8" fill="#0f172a"/>
        <circle cx="34.2" cy="29" r="1" fill="#ffffff"/>
        <circle cx="44.2" cy="29" r="1" fill="#ffffff"/>
        <polygon points="38,33 42,33 40,38" fill="#fde047" stroke="#b45309" stroke-width="1"/>
      </svg>`,

    mystery: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" class="sprite-svg sprite-creature sprite-mystery" aria-hidden="true">
        <ellipse cx="40" cy="66" rx="20" ry="5" fill="rgba(0,0,0,0.3)"/>
        <path d="M22 56 Q20 32 40 24 Q60 32 58 56 Q48 62 40 60 Q32 62 22 56 Z" fill="#1e293b" stroke="#475569" stroke-width="2"/>
        <text x="40" y="48" text-anchor="middle" fill="#94a3b8" font-family="'Silkscreen', monospace" font-size="22" font-weight="700">?</text>
      </svg>`,
  };

  const BAIT_SVGS = {
    berry: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="sprite-svg sprite-bait" aria-hidden="true">
        <path d="M32 16 Q38 8 46 12 Q40 20 32 18 Z" fill="#10b981" stroke="#065f46" stroke-width="1.8"/>
        <path d="M31 17 Q24 9 18 13 Q23 20 31 18 Z" fill="#34d399" stroke="#065f46" stroke-width="1.8"/>
        <circle cx="25" cy="31" r="10" fill="#6366f1" stroke="#312e81" stroke-width="2"/>
        <circle cx="39" cy="31" r="10" fill="#4f46e5" stroke="#312e81" stroke-width="2"/>
        <circle cx="32" cy="41" r="11" fill="#4338ca" stroke="#312e81" stroke-width="2"/>
        <circle cx="23" cy="27" r="3" fill="#c7d2fe" opacity="0.8"/>
        <circle cx="30" cy="38" r="2.5" fill="#c7d2fe" opacity="0.7"/>
      </svg>`,

    apple: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="sprite-svg sprite-bait" aria-hidden="true">
        <defs>
          <linearGradient id="goldApple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="55%" stop-color="#fbbf24"/>
            <stop offset="100%" stop-color="#d97706"/>
          </linearGradient>
        </defs>
        <path d="M32 17 Q32 9 37 7" stroke="#78350f" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M33 13 Q42 8 47 14 Q40 20 33 15 Z" fill="#10b981" stroke="#065f46" stroke-width="1.6"/>
        <path d="M32 19 C20 15 12 24 14 37 C16 49 25 56 32 54 C39 56 48 49 50 37 C52 24 44 15 32 19 Z" fill="url(#goldApple)" stroke="#92400e" stroke-width="2"/>
        <path d="M22 25 Q19 31 21 37" stroke="#fef9c3" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>
        <polygon points="45,21 47,25 51,26 47,28 45,32 43,28 39,26 43,25" fill="#fef08a"/>
      </svg>`,

    truffle: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="sprite-svg sprite-bait" aria-hidden="true">
        <defs>
          <linearGradient id="mysticCap" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#c084fc"/>
            <stop offset="100%" stop-color="#6d28d9"/>
          </linearGradient>
        </defs>
        <!-- Stem -->
        <path d="M25 36 L23 51 Q32 55 41 51 L39 36 Z" fill="#fef3c7" stroke="#78350f" stroke-width="2"/>
        <!-- Glowing Cap -->
        <path d="M12 36 Q12 14 32 14 Q52 14 52 36 Q32 41 12 36 Z" fill="url(#mysticCap)" stroke="#4c1d95" stroke-width="2"/>
        <circle cx="24" cy="25" r="3" fill="#fde047" opacity="0.9"/>
        <circle cx="38" cy="22" r="2.4" fill="#fde047" opacity="0.9"/>
        <circle cx="43" cy="30" r="2" fill="#e9d5ff" opacity="0.85"/>
        <circle cx="29" cy="31" r="1.8" fill="#e9d5ff" opacity="0.85"/>
      </svg>`,
  };

  function getCreatureSvg(id) {
    return CREATURE_SVGS[id] || CREATURE_SVGS.snail;
  }

  function getBaitSvg(id) {
    return BAIT_SVGS[id] || BAIT_SVGS.berry;
  }

  function setSvgContent(container, svgMarkup) {
    if (!container || !svgMarkup) return;
    try {
      container.innerHTML = svgMarkup.trim();
    } catch (_err) {
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgMarkup.trim(), "image/svg+xml");
      const svgEl = doc.documentElement;
      if (svgEl && svgEl.nodeName.toLowerCase() === "svg") {
        container.replaceChildren(document.importNode(svgEl, true));
      }
    }
  }

  window.FocusSprites = {
    getCreatureSvg,
    getBaitSvg,
    CREATURE_SVGS,
    BAIT_SVGS,
    renderCreature(container, id) {
      if (!container) return;
      setSvgContent(container, getCreatureSvg(id));
    },
    renderBait(container, id) {
      if (!container) return;
      setSvgContent(container, getBaitSvg(id));
    },
  };
})();
