// Illustrations de l'application.
//
// Chaque image est référencée par `new URL(..., import.meta.url)` :
// - Vite résout ces URL au build et émet les fichiers dans `dist/assets/`
//   (avant, de simples chemins texte '/src/assets/…' produisaient des 404
//   sur le site publié) ;
// - Node (tests `engines.test.ts` via tsx) peut charger ce module sans
//   essayer d'ouvrir les fichiers .jpg, contrairement à un `import` direct.
export const IMAGES = {
  hero: new URL('../assets/images/hero_inner_harmony_1793619070819.jpg', import.meta.url).href,
  compass: new URL('../assets/images/illustration_personality_compass_1793619071305.jpg', import.meta.url).href,
  astro: new URL('../assets/images/illustration_astro_constellations_1793619072266.jpg', import.meta.url).href,
  community: new URL('../assets/images/illustration_community_circle_1793619074740.jpg', import.meta.url).href,
  crossroads: new URL('../assets/images/multimedia_test_scene_1793619076884.jpg', import.meta.url).href,
  literaryAtelier: new URL('../assets/images/literary_botanical_atelier_1793622366313.jpg', import.meta.url).href,
  academicStudio: new URL('../assets/images/academic_science_studio_1793622367487.jpg', import.meta.url).href,
  elementsFresco: new URL('../assets/images/zodiac_elements_fresco_1793622369967.jpg', import.meta.url).href,
  courtyardFriends: new URL('../assets/images/sunlit_courtyard_friends_1793622371346.jpg', import.meta.url).href,
  prismArt: new URL('../assets/images/geometric_prism_art_1793622371673.jpg', import.meta.url).href,
  harmonyDuo: new URL('../assets/images/harmony_duo_illustration_1793622371802.jpg', import.meta.url).href,
  bgFresco: new URL('../assets/images/bg_celestial_botanical_fresco_1793623884439.jpg', import.meta.url).href,
  bgMobileTapestry: new URL('../assets/images/bg_mobile_illustrated_tapestry_1793623885784.jpg', import.meta.url).href,
};
