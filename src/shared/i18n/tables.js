// One file per language; scripts/bundle.mjs inlines them back into a single object literal at build, which
// scripts/i18n-split.mjs then splits per language (English stays in the bundle).
import en from "./en.js";
import fr from "./fr.js";
import de from "./de.js";
import es from "./es.js";
import sr from "./sr.js";
import srLatn from "./sr-Latn.js";
import it from "./it.js";
import nl from "./nl.js";
import pt from "./pt.js";
import pl from "./pl.js";
import ro from "./ro.js";
import da from "./da.js";
import sv from "./sv.js";
import bg from "./bg.js";
import ru from "./ru.js";
import uk from "./uk.js";
import hu from "./hu.js";
import sk from "./sk.js";
import cs from "./cs.js";
import sl from "./sl.js";
import lv from "./lv.js";
import el from "./el.js";

// Strings shared by the cards; a card's own dictionary wins over these.
export const RC_I18N = {
  en: en.RC_I18N,
  fr: fr.RC_I18N,
  de: de.RC_I18N,
  es: es.RC_I18N,
  sr: sr.RC_I18N,
  "sr-Latn": srLatn.RC_I18N,
  it: it.RC_I18N,
  nl: nl.RC_I18N,
  pt: pt.RC_I18N,
  pl: pl.RC_I18N,
  ro: ro.RC_I18N,
  da: da.RC_I18N,
  sv: sv.RC_I18N,
  bg: bg.RC_I18N,
  ru: ru.RC_I18N,
  uk: uk.RC_I18N,
  hu: hu.RC_I18N,
  sk: sk.RC_I18N,
  cs: cs.RC_I18N,
  sl: sl.RC_I18N,
  lv: lv.RC_I18N,
  el: el.RC_I18N,
};

// Strings of the subscriptions cards; the shared ones above (editor basics) complete them.
export const SU_I18N = {
  en: en.SU_I18N,
  fr: fr.SU_I18N,
  de: de.SU_I18N,
  es: es.SU_I18N,
  sr: sr.SU_I18N,
  "sr-Latn": srLatn.SU_I18N,
  it: it.SU_I18N,
  nl: nl.SU_I18N,
  pt: pt.SU_I18N,
  pl: pl.SU_I18N,
  ro: ro.SU_I18N,
  da: da.SU_I18N,
  sv: sv.SU_I18N,
  bg: bg.SU_I18N,
  ru: ru.SU_I18N,
  uk: uk.SU_I18N,
  hu: hu.SU_I18N,
  sk: sk.SU_I18N,
  cs: cs.SU_I18N,
  sl: sl.SU_I18N,
  lv: lv.SU_I18N,
  el: el.SU_I18N,
};
