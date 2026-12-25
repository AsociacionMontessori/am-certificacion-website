import { useSyncExternalStore } from "react"
import { neuroCheckout } from "../data/programasOferta"

const subscribe = () => () => {}
const serverSearch = () => ""

// Gatsby generates one HTML file per language, without a query string.
// Match that initial render before applying a program from the actual URL.
// Gatsby supplies a fresh search string on client-side navigation.
export const useNeuroCheckout = search => {
  const currentSearch = useSyncExternalStore(subscribe, () => search || "", serverSearch)
  return neuroCheckout(currentSearch)
}
