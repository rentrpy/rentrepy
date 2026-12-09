export type ArtworkTag =
  | "original"
  | "fanart"
  | "vtuber"
  | "chibi"
  | "charadesign"
  | "commission"
  | "animation";

export interface ArtworkItem {
  id: string;
  title: string;
  alt: string;
  year: number;
  tags: ArtworkTag[];
  ratio: number;
  imgSrc: string;
  videoId?: string;
  featuredInSlider?: boolean;
  sliderOrder?: number;
  inArchive?: boolean;
}

export const artworks: ArtworkItem[] = [
  // 2026
  {
    id: "death-chibi-3d-2026",
    title: "Death Chibi 3D",
    alt: "Death Chibi 3D",
    year: 2026,
    tags: ["fanart", "chibi", "animation"],
    ratio: 1,
    videoId: "xdfnPq68_Xo",
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772819455/rentrpy-deathchib3d-263_epgvck.webp",
  },

  // 2025
  {
    id: "akiyama-mizuki-2025",
    title: "Akiyama Mizuki (Project Sekai)",
    alt: "Akiyama Mizuki (Project Sekai)",
    year: 2025,
    tags: ["fanart"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357958/rentrpy-akymmzk-2510_clownl.webp",
    featuredInSlider: true,
    sliderOrder: 1,
  },
  {
    id: "life-happens-cover-1-2025",
    title: "Life Happens Cover",
    alt: "Life Happens Cover",
    year: 2025,
    tags: ["original", "commission"],
    ratio: 1.8,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357956/rentrpy-lifehappens-cvr1-258_ynoyvn.webp",
    featuredInSlider: true,
    sliderOrder: 4,
  },
  {
    id: "life-happens-cover-2-2025",
    title: "Life Happens Cover",
    alt: "Life Happens Cover",
    year: 2025,
    tags: ["original", "commission"],
    ratio: 1.8,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357953/rentrpy-lifehappens-cvr2-258_fi6vm5.webp",
    featuredInSlider: true,
    sliderOrder: 7,
  },
  {
    id: "life-happens-design-2025",
    title: "Life Happens Design",
    alt: "Life Happens Design",
    year: 2025,
    tags: ["original", "commission"],
    ratio: 1.2,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357953/rentrpy-lifehappens-cast-258_k3de04.webp",
  },
  {
    id: "shinonome-ena-2025",
    title: "Shinonome Ena",
    alt: "Shinonome Ena",
    year: 2025,
    tags: ["fanart"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357952/rentrpy-bdenan-254_rkvlzh.webp",
    featuredInSlider: true,
    sliderOrder: 6,
  },

  // 2024
  {
    id: "flandre-commission-2024",
    title: "Flandre Commission",
    alt: "Flandre Commission",
    year: 2024,
    tags: ["fanart", "commission"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357948/rentrpy-comm-flandre-247_bunlkw.webp",
    featuredInSlider: true,
    sliderOrder: 3,
    inArchive: false,
  },
  {
    id: "studio-cb-pokemon-2024",
    title: "The Studio CB Entry - Pokemon",
    alt: "The Studio CB Entry - Pokemon",
    year: 2024,
    tags: ["original"],
    ratio: 1.3,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357953/rentrpy-studiocb-pkmn-2412_tj3j6d.webp",
    featuredInSlider: true,
    sliderOrder: 9,
  },
  {
    id: "enanan-x-liko-2024",
    title: "Enanan x Liko",
    alt: "Enanan x Liko",
    year: 2024,
    tags: ["fanart"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357951/rentrpy-enahllwn-2411_ptjj4w.webp",
  },
  {
    id: "shinonome-ena-heart-2024",
    title: "Shinonome Ena - Heart!",
    alt: "Shinonome Ena - Heart!",
    year: 2024,
    tags: ["fanart"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357947/rentrpy-enaheart-2410_uy7svj.webp",
  },
  {
    id: "luna-character-design-2024",
    title: "Luna Character Design",
    alt: "Luna Character Design",
    year: 2024,
    tags: ["original", "charadesign"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357947/rentrpy-ldraft-2410_xgkdsg.webp",
  },
  {
    id: "stellaris-design-draft1-2024",
    title: "Stellaris Design Draft1",
    alt: "Stellaris Design Draft1",
    year: 2024,
    tags: ["original", "charadesign", "commission"],
    ratio: 1.5,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357946/rentrpy-vtbcncept-248_mkdtco.webp",
  },
  {
    id: "untitled-2024",
    title: "Untitled",
    alt: "Untitled",
    year: 2024,
    tags: ["original"],
    ratio: 0.7,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357949/rentrpy-untitled-246_qlwejr.webp",
    featuredInSlider: true,
    sliderOrder: 5,
  },
  {
    id: "snacks-time-with-firefly-2024",
    title: "Snacks Time with Firefly",
    alt: "Snacks Time with Firefly",
    year: 2024,
    tags: ["fanart"],
    ratio: 0.7,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357945/rentrpy-firefly-246_cbp2ad.webp",
  },
  {
    id: "catching-eels-2024",
    title: "Catching Eels",
    alt: "Catching Eels",
    year: 2024,
    tags: ["fanart", "chibi", "commission"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357945/rentrpy-comm-mixedfishsoup-244_ddkgew.webp",
  },
  {
    id: "chibi-yuuma-2024",
    title: "Chibi Yuuma",
    alt: "Chibi Yuuma",
    year: 2024,
    tags: ["fanart", "chibi"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357945/rentrpy-comm-yuuma-241_as3pru.webp",
  },

  // 2023
  {
    id: "the-studio-cb-entry-2023",
    title: "The Studio CB Entry",
    alt: "The Studio CB Entry",
    year: 2023,
    tags: ["original"],
    ratio: 1.7,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357940/rentrpy-cb-oto-2310_ezuvxg.webp",
  },
  {
    id: "atlas-aidoru-mephisto-2023",
    title: "Atlas Aidoru/Mephisto",
    alt: "Atlas Aidoru/Mephisto",
    year: 2023,
    tags: ["original", "fanart", "commission"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357941/rentrpy-aimeph-237_p2eeqm.webp",
  },
  {
    id: "hide-the-pain-shion-2023",
    title: "Hide-the-pain Shion",
    alt: "Hide-the-pain Shion",
    year: 2023,
    tags: ["vtuber", "chibi", "fanart"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357941/rentrpy-shionchib-236_ni0rwr.webp",
  },
  {
    id: "teto-koi-2023",
    title: "Teto Koi",
    alt: "Teto Koi",
    year: 2023,
    tags: ["fanart", "commission"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357940/rentrpy-comm-teto-236_wq3t6d.webp",
  },
  {
    id: "chibi-crane-2023",
    title: "Chibi Crane!",
    alt: "Chibi Crane!",
    year: 2023,
    tags: ["chibi", "commission"],
    ratio: 1.3,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357939/rentrpy-comm-chibcrane-236_fnwkqp.webp",
  },
  {
    id: "ghost-city-tokyo-atlas-2023",
    title: "Ghost City Tokyo Atlas",
    alt: "Ghost City Tokyo Atlas",
    year: 2023,
    tags: ["original", "fanart"],
    ratio: 1.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357940/rentrpy-yuureitky-233_xkxelv.webp",
  },

  // 2022
  {
    id: "nazuna-vtuber-2022",
    title: "Nazuna (vtuber)",
    alt: "Nazuna (vtuber)",
    year: 2022,
    tags: ["vtuber", "fanart", "commission"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357939/rentrpy-comm-naz-2212_n30vym.webp",
  },
  {
    id: "atlas-dreamy-2022",
    title: "Atlas - Dreamy",
    alt: "Atlas - Dreamy",
    year: 2022,
    tags: ["original", "commission"],
    ratio: 1.5,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357938/rentrpy-omoi-2211_yj9gc5.webp",
  },
  {
    id: "atelier-ryza-25th-2022",
    title: "Atelier Ryza 25th Anniv Art",
    alt: "Atelier Ryza 25th Anniv Art",
    year: 2022,
    tags: ["fanart"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357939/rentrpy-atlryza-2210_u2uagp.webp",
    featuredInSlider: true,
    sliderOrder: 2,
  },
  {
    id: "nanto-kanaru-3dlive-2022",
    title: "Nanto Kanaru 3DLive",
    alt: "Nanto Kanaru 3DLive",
    year: 2022,
    tags: ["vtuber", "fanart"],
    ratio: 1.25,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357938/rentrpy-kanaru3d-2210_zilasx.webp",
  },
  {
    id: "fukurou-character-sheet-2022",
    title: "Fukurou Character Sheet",
    alt: "Fukurou Character Sheet",
    year: 2022,
    tags: ["original", "vtuber", "charadesign", "commission"],
    ratio: 1.7,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357939/rentrpy-kurousheet-2210_cqwyre.webp",
  },
  {
    id: "genshin-nahida-2022",
    title: "Genshin - Nahida",
    alt: "Genshin - Nahida",
    year: 2022,
    tags: ["fanart"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357939/rentrpy-nahida-2210_ucm9qx.webp",
  },
  {
    id: "aoi-kiseki-design-sheet-2022",
    title: "Aoi Kiseki Design Sheet",
    alt: "Aoi Kiseki Design Sheet",
    year: 2022,
    tags: ["original", "vtuber", "charadesign"],
    ratio: 1.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357938/rentrpy-aoisheet-2210_plltmz.webp",
  },
  {
    id: "maria-marionette-2022",
    title: "Maria Marionette",
    alt: "Maria Marionette",
    year: 2022,
    tags: ["vtuber", "fanart"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357938/rentrpy-mrntmaria-228_yf905b.webp",
    featuredInSlider: true,
    sliderOrder: 8,
  },
  {
    id: "aoi-teehee-2022",
    title: "Aoi - Teehee!",
    alt: "Aoi - Teehee!",
    year: 2022,
    tags: ["original"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357965/rentrpy-tehe-222_uvhgsg.webp",
  },

  // 2021
  {
    id: "seiso-oc-2021",
    title: "Seiso OC",
    alt: "Seiso OC",
    year: 2021,
    tags: ["original", "fanart"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357966/rentrpy-seiso-2112_ikwls9.webp",
  },
  {
    id: "kanaru-halloween-2021",
    title: "Kanaru Halloween Fanart",
    alt: "Kanaru Halloween Fanart",
    year: 2021,
    tags: ["vtuber", "fanart"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357966/rentrpy-kanaruhllwn-2110_csozf9.webp",
  },
  {
    id: "tokoyami-towa-2021",
    title: "Tokoyami Towa",
    alt: "Tokoyami Towa",
    year: 2021,
    tags: ["vtuber", "fanart"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357965/rentrpy-towa-2110_fylxoj.webp",
  },
  {
    id: "nanto-kanaru-chibi-2021",
    title: "Nanto Kanaru Chibi",
    alt: "Nanto Kanaru Chibi",
    year: 2021,
    tags: ["vtuber", "fanart", "chibi"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357965/rentrpy-kanaruchib-2110_byugz5.webp",
  },
  {
    id: "hu-tao-2021",
    title: "Hu Tao",
    alt: "Hu Tao",
    year: 2021,
    tags: ["fanart"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357961/rentrpy-hu-1022_bxva4l.webp",
  },
  {
    id: "coco-kaichou-farewell-2021",
    title: "Coco Kaichou - Farewell",
    alt: "Coco Kaichou - Farewell",
    year: 2021,
    tags: ["vtuber", "fanart"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357961/rentrpy-kaichou-2110_szqioe.webp",
  },
  {
    id: "yoimiya-firework-night-2021",
    title: "Yoimiya - Firework Night",
    alt: "Yoimiya - Firework Night",
    year: 2021,
    tags: ["fanart"],
    ratio: 0.6,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357959/rentrpy-yoimiya-218_fmi16x.webp",
  },

  // 2020
  {
    id: "aoi-king-2020",
    title: "Aoi KING",
    alt: "Aoi KING",
    year: 2020,
    tags: ["original", "fanart"],
    ratio: 1.6,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357959/rentrpy-aoking-2012_hdj1vz.webp",
  },
  {
    id: "lyrica-getting-over-it-2020",
    title: "Lyrica - Getting Over It",
    alt: "Lyrica - Getting Over It",
    year: 2020,
    tags: ["vtuber", "fanart", "chibi"],
    ratio: 1,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357958/rentrpy-lyricaGOI-207_sowoh2.webp",
  },
  {
    id: "kitsune-2020",
    title: "kitsune",
    alt: "kitsune",
    year: 2020,
    tags: ["original"],
    ratio: 0.75,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357959/rentrpy-kitsune-207_kxe5my.webp",
  },

  // 2018
  {
    id: "sketch2-2018",
    title: "sketch2",
    alt: "sketch2",
    year: 2018,
    tags: ["original"],
    ratio: 0.8,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357957/rentrpy-sketch2-188_tx9z7u.webp",
  },
  {
    id: "sketch1-2018",
    title: "sketch1",
    alt: "sketch1",
    year: 2018,
    tags: ["original"],
    ratio: 0.8,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357955/rentrpy-sketch1-188_d0j70g.webp",
  },
  {
    id: "p5-futaba-2018",
    title: "p5 futaba",
    alt: "p5 futaba",
    year: 2018,
    tags: ["fanart"],
    ratio: 0.7,
    imgSrc: "https://res.cloudinary.com/dcmvh3uii/image/upload/v1772357953/rentrpy-futaba-188_lljmas.webp",
  },
];

export function getFeaturedSliderArtworks(): ArtworkItem[] {
  return artworks
    .filter((item) => item.featuredInSlider)
    .sort((a, b) => (a.sliderOrder ?? Number.MAX_SAFE_INTEGER) - (b.sliderOrder ?? Number.MAX_SAFE_INTEGER));
}

export function getArchiveArtworksByYear(): { year: number; items: ArtworkItem[] }[] {
  const groups = new Map<number, ArtworkItem[]>();

  for (const item of artworks) {
    if (item.inArchive === false) continue;
    const list = groups.get(item.year);
    if (list) {
      list.push(item);
    } else {
      groups.set(item.year, [item]);
    }
  }

  return Array.from(groups.entries())
    .sort(([yearA], [yearB]) => yearB - yearA)
    .map(([year, items]) => ({ year, items }));
}
