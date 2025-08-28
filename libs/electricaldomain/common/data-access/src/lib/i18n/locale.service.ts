import { Injectable } from '@angular/core';
import { getBrowserLang } from '@jsverse/transloco';
import { registerLocaleData } from '@angular/common';

// Import locale data
import localeEn from '@angular/common/locales/en';
import localeDe from '@angular/common/locales/de';
import localeNl from '@angular/common/locales/nl';

// Import locale constants
import { languageDutch, languageGerman, languageEnglishGB } from '../common.constants';

// Array of supported languages
const SUPPORTED_LANGUAGES = [languageDutch, languageGerman, languageEnglishGB] as const;

/**
 * Service responsible for handling locale settings across ElectricalDomain components
 */
@Injectable()
export class LocaleService {
  /**
   * Constructor registers all required locale data
   */
  constructor() {
    // Register all locale data needed by the application
    this.registerAllLocales();
  }

  /**
   * Registers all locale data required by the application
   * This ensures that date, number, and currency pipes work correctly
   */
  private registerAllLocales(): void {
    // Register locale data for different languages
    registerLocaleData(localeEn, languageEnglishGB);
    registerLocaleData(localeDe, languageGerman);
    registerLocaleData(localeNl, languageDutch);
    
    console.log('LocaleService: All locales registered successfully');
  }
  /**
   * Gets the appropriate locale string based on the browser language
   * Returns the browser language or defaults to English
   */
  getLocale(): string {
    const lang = getBrowserLang() || languageEnglishGB;

    return SUPPORTED_LANGUAGES.includes(lang as any) ? lang : languageEnglishGB;
  }
}
