import { Injectable } from '@angular/core';
import { getBrowserLang } from '@jsverse/transloco';
import { registerLocaleData } from '@angular/common';

// Import locale data
import localeEn from '@angular/common/locales/en';
import localeDe from '@angular/common/locales/de';
import localeNl from '@angular/common/locales/nl';

// Supported locales
const LOCALE_DUTCH = 'nl';
const LOCALE_GERMAN = 'de';
const LOCALE_ENGLISH = 'en-GB';

// Array of supported languages 
const SUPPORTED_LANGUAGES = [LOCALE_DUTCH, LOCALE_GERMAN, LOCALE_ENGLISH] as const;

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
    registerLocaleData(localeEn, LOCALE_ENGLISH);
    registerLocaleData(localeDe, LOCALE_GERMAN);
    registerLocaleData(localeNl, LOCALE_DUTCH);
    
    console.log('LocaleService: All locales registered successfully');
  }
  /**
   * Gets the appropriate locale string based on the browser language
   * Returns the browser language or defaults to English
   */
  getLocale(): string {
    const lang = getBrowserLang() || LOCALE_ENGLISH;

    return SUPPORTED_LANGUAGES.includes(lang as any) ? lang : LOCALE_ENGLISH;
  }
}
