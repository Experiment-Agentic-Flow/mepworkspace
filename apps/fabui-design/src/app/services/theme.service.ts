import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type Theme = 'modus-modern-light' | 'modus-modern-dark' | 'modus-classic-light' | 'modus-classic-dark';
export type ThemePreference = 'light' | 'dark' | 'auto';

@Injectable({ providedIn: 'root' })
export class ThemeService implements OnDestroy {
  private readonly STORAGE_KEY = 'fabui-theme-preference';
  private currentTheme$ = new BehaviorSubject<Theme>('modus-modern-light');
  private currentPreference$ = new BehaviorSubject<ThemePreference>('auto');
  private initialized = false;
  private mediaQuery?: MediaQueryList;
  private mediaQueryListener?: (e: MediaQueryListEvent) => void;

  constructor() {
    this.initializeTheme();
  }

  private initializeTheme(): void {
    if (this.initialized) return;

    // Check localStorage for saved preference
    const savedPreference = localStorage.getItem(this.STORAGE_KEY) as ThemePreference | null;
    const preference = savedPreference || 'auto';
    
    // Set up media query listener for auto mode
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Apply the preference
    this.applyThemePreference(preference);
    
    // Listen for system preference changes (only matters in auto mode)
    this.mediaQueryListener = (e: MediaQueryListEvent) => {
      if (this.currentPreference$.value === 'auto') {
        const newTheme: Theme = e.matches ? 'modus-modern-dark' : 'modus-modern-light';
        this.applyTheme(newTheme);
      }
    };
    
    // Modern browsers
    if (this.mediaQuery.addEventListener) {
      this.mediaQuery.addEventListener('change', this.mediaQueryListener);
    } else {
      // Fallback for older browsers
      this.mediaQuery.addListener(this.mediaQueryListener);
    }
    
    this.initialized = true;
  }

  private isValidTheme(theme: string): theme is Theme {
    return ['modus-modern-light', 'modus-modern-dark', 'modus-classic-light', 'modus-classic-dark'].includes(theme);
  }

  private applyTheme(theme: Theme): void {
    // Apply theme to document root (Modus WC reads this)
    document.documentElement.setAttribute('data-theme', theme);
    // Also set on body for compatibility
    document.body.setAttribute('data-theme', theme);
    
    // Update observable
    this.currentTheme$.next(theme);
  }

  private applyThemePreference(preference: ThemePreference): void {
    this.currentPreference$.next(preference);
    
    let theme: Theme;
    if (preference === 'auto') {
      // Use system preference
      const prefersDark = this.mediaQuery?.matches || false;
      theme = prefersDark ? 'modus-modern-dark' : 'modus-modern-light';
    } else if (preference === 'dark') {
      theme = 'modus-modern-dark';
    } else {
      theme = 'modus-modern-light';
    }
    
    this.applyTheme(theme);
  }

  /**
   * Set theme preference (light, dark, or auto)
   */
  public setThemePreference(preference: ThemePreference): void {
    localStorage.setItem(this.STORAGE_KEY, preference);
    this.applyThemePreference(preference);
  }

  /**
   * Get current theme preference
   */
  public getThemePreference(): ThemePreference {
    return this.currentPreference$.value;
  }

  /**
   * Manually set a specific theme (for backwards compatibility)
   */
  public setThemeManually(theme: Theme): void {
    // Convert theme to preference
    const preference: ThemePreference = theme.includes('dark') ? 'dark' : 'light';
    this.setThemePreference(preference);
  }

  /**
   * Toggle between light and dark themes (for backwards compatibility)
   */
  public toggleTheme(): void {
    const current = this.getCurrentTheme();
    const newPreference: ThemePreference = current.includes('dark') ? 'light' : 'dark';
    this.setThemePreference(newPreference);
  }

  getCurrentTheme(): Theme {
    return this.currentTheme$.value;
  }

  isDarkMode(): boolean {
    return this.getCurrentTheme().includes('dark');
  }

  observeTheme(): Observable<Theme> {
    return this.currentTheme$.asObservable();
  }

  observeThemePreference(): Observable<ThemePreference> {
    return this.currentPreference$.asObservable();
  }

  ngOnDestroy(): void {
    // Clean up media query listener
    if (this.mediaQuery && this.mediaQueryListener) {
      if (this.mediaQuery.removeEventListener) {
        this.mediaQuery.removeEventListener('change', this.mediaQueryListener);
      } else {
        // Fallback for older browsers
        this.mediaQuery.removeListener(this.mediaQueryListener);
      }
    }
  }
}

