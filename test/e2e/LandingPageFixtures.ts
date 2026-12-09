// What the e2e specs expect the server HTML to say, written out from the spec and the owner's copy (ticket 10).
export const SITE_URL = 'https://n2shader.co.uk'

export const DESCRIPTIONS = {
  en: 'At N2Shader, every website is a one-of-a-kind piece of digital art. We build immersive experiences that make customers feel something before they read a single word, because that is what they remember.',
  es: 'En N2Shader, cada sitio web es una obra de arte digital única. Creamos experiencias inmersivas que tus usuarios no olvidarán.',
}

// The search and share snippets: a shorter English text (owner, 2026-12-09); Spanish reuses its description.
export const META_DESCRIPTIONS = {
  en: 'N2Shader builds one-of-a-kind websites as digital art: immersive experiences that make customers feel something before they read a word.',
  es: DESCRIPTIONS.es,
}
