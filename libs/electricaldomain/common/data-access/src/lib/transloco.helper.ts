import { TranslocoService } from "@ngneat/transloco";

export function setupTransloco(service: TranslocoService, lang: string, defaultLang: string = 'en' ) {
    service.setFallbackLangForMissingTranslation({fallbackLang: defaultLang});
    service.setDefaultLang('en');
    if(!service.isLang(lang)){
      console.log("Language does not exist:", lang);
      lang = 'en';
    }
    service.setActiveLang(lang);
    console.log("Language set to: ", lang);
}