import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type Theme = 'modus-modern-light' | 'modus-modern-dark' | 'modus-classic-light' | 'modus-classic-dark';

@Injectable({ providedIn: 'root' })
export class ThemeService implements OnDestroy {
  private currentTheme$ = new BehaviorSubject<Theme>('modus-modern-light');
  private initialized = false;
  private mediaQuery?: MediaQueryList;
  private mediaQueryListener?: (e: MediaQueryListEvent) => void;

  constructor() {
    // Sync with what main.ts already set
    const currentTheme = document.documentElement.getAttribute('data-theme') as Theme | null;
    if (currentTheme && this.isValidTheme(currentTheme)) {
      this.currentTheme$.next(currentTheme);
      this.initialized = true;
    } else {
      this.initializeTheme();
    }
  }

  private initializeTheme(): void {
    if (this.initialized) return;

    // Get system preference
    this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const prefersDark = this.mediaQuery.matches;
    const defaultTheme: Theme = prefersDark ? 'modus-modern-dark' : 'modus-modern-light';
    
    this.setTheme(defaultTheme, false);
    
    // Listen for system preference changes
    this.mediaQueryListener = (e: MediaQueryListEvent) => {
      const newTheme: Theme = e.matches ? 'modus-modern-dark' : 'modus-modern-light';
      this.setTheme(newTheme, false);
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

  private setTheme(theme: Theme, saveToStorage: boolean = false): void {
    // Apply theme to document root (Modus WC reads this)
    document.documentElement.setAttribute('data-theme', theme);
    // Also set on body for compatibility
    document.body.setAttribute('data-theme', theme);
    
    // Update observable
    this.currentTheme$.next(theme);
  }

  /**
   * Manually set a specific theme
   */
  public setThemeManually(theme: Theme): void {
    this.setTheme(theme, false);
  }

  /**
   * Toggle between light and dark themes
   */
  public toggleTheme(): void {
    const current = this.getCurrentTheme();
    const newTheme: Theme = current.includes('dark') 
      ? 'modus-modern-light' 
      : 'modus-modern-dark';
    this.setTheme(newTheme, false);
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

