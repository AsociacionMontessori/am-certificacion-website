import { STORAGE_KEY_LANGUAGE } from "./config"

export const storeLanguageChoice = language => {
  try {
    window.localStorage.setItem(STORAGE_KEY_LANGUAGE, language)
  } catch (e) {
    // almacenamiento bloqueado (modo privado estricto): seguimos sin persistir
  }
}
