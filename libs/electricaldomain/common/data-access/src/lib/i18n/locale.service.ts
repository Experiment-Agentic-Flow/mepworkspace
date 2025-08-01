import { Injectable } from '@angular/core';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { registerLocaleData } from '@angular/common';

// Import locale data
import localeEn from '@angular/common/locales/en';
import localeDe from '@angular/common/locales/de';
import localeNl from '@angular/common/locales/nl';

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
    registerLocaleData(localeEn, 'en-GB');
    registerLocaleData(localeDe, 'de');
    registerLocaleData(localeNl, 'nl');
    
    console.log('LocaleService: All locales registered successfully');
  }
  /**
   * Gets the appropriate locale string based on the browser language
   * Maps browser language codes to their corresponding locales
   */
  getLocale(): string {
    // Map language codes to their corresponding locale
    const localeMap: Record<string, string> = {
      'nl': 'nl',
      'nl-NL': 'nl',
      'de': 'de',
      'de-DE': 'de'
    };
    
    const lang = getBrowserCultureLang();
    // Return the mapped locale or default to en-GB
    return localeMap[lang] || 'en-GB';
  }
}
