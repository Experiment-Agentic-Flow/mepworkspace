import { TranslocoService } from "@jsverse/transloco";

export function setupTransloco(service: TranslocoService, lang: string, defaultLang: string = 'en' ) {
    service.setFallbackLangForMissingTranslation({fallbackLang: defaultLang});
    service.setDefaultLang(defaultLang);
    if(!service.isLang(lang)){
      console.log("Language does not exist:", lang);
      lang = defaultLang;
    }
    service.setActiveLang(lang);
    console.log("Language set to: ", lang);
}