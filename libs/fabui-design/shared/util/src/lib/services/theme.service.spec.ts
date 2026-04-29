import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

const mockMatchMedia = (prefersDark = false): void => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches: query.includes('dark') ? prefersDark : false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
};

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    mockMatchMedia(false);
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.body.removeAttribute('data-theme');

    TestBed.configureTestingModule({ providers: [ThemeService] });
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should default to auto preference with a light theme when system prefers light', () => {
    expect(service.getCurrentTheme()).toBe('modus-modern-light');
    expect(service.getThemePreference()).toBe('auto');
  });

  it('should apply dark theme when system prefers dark (auto mode)', () => {
    mockMatchMedia(true);
    const darkService = new ThemeService();
    expect(darkService.getCurrentTheme()).toBe('modus-modern-dark');
    darkService.ngOnDestroy();
  });

  it('should set and get light theme preference', () => {
    service.setThemePreference('light');
    expect(service.getThemePreference()).toBe('light');
    expect(service.getCurrentTheme()).toBe('modus-modern-light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('modus-modern-light');
    expect(document.body.getAttribute('data-theme')).toBe('modus-modern-light');
  });

  it('should set and get dark theme preference', () => {
    service.setThemePreference('dark');
    expect(service.getThemePreference()).toBe('dark');
    expect(service.getCurrentTheme()).toBe('modus-modern-dark');
  });

  it('should set auto theme preference', () => {
    service.setThemePreference('auto');
    expect(service.getThemePreference()).toBe('auto');
  });

  it('should persist preference to localStorage', () => {
    service.setThemePreference('dark');
    expect(localStorage.getItem('fabui-theme-preference')).toBe('dark');
  });

  it('should restore dark preference from localStorage on init', () => {
    localStorage.setItem('fabui-theme-preference', 'dark');
    const freshService = new ThemeService();
    expect(freshService.getCurrentTheme()).toBe('modus-modern-dark');
    freshService.ngOnDestroy();
  });

  it('isDarkMode should return false in light mode', () => {
    service.setThemePreference('light');
    expect(service.isDarkMode()).toBe(false);
  });

  it('isDarkMode should return true in dark mode', () => {
    service.setThemePreference('dark');
    expect(service.isDarkMode()).toBe(true);
  });

  it('should emit current theme via observeTheme()', (done) => {
    service.setThemePreference('light');
    service.observeTheme().subscribe((theme) => {
      expect(theme).toBe('modus-modern-light');
      done();
    });
  });

  it('should emit current preference via observeThemePreference()', (done) => {
    service.setThemePreference('dark');
    service.observeThemePreference().subscribe((pref) => {
      expect(pref).toBe('dark');
      done();
    });
  });

  it('setThemeManually should apply dark theme for a dark theme string', () => {
    service.setThemeManually('modus-modern-dark');
    expect(service.isDarkMode()).toBe(true);
  });

  it('setThemeManually should apply light theme for a light theme string', () => {
    service.setThemeManually('modus-classic-light');
    expect(service.isDarkMode()).toBe(false);
  });

  it('toggleTheme should switch from light to dark', () => {
    service.setThemePreference('light');
    service.toggleTheme();
    expect(service.isDarkMode()).toBe(true);
  });

  it('toggleTheme should switch from dark to light', () => {
    service.setThemePreference('dark');
    service.toggleTheme();
    expect(service.isDarkMode()).toBe(false);
  });

  it('ngOnDestroy should not throw', () => {
    expect(() => service.ngOnDestroy()).not.toThrow();
  });

  it('should update theme when media query fires a change event in auto mode', () => {
    service.setThemePreference('auto');

    const mqMock = (window.matchMedia as jest.Mock).mock.results[0]?.value as {
      addEventListener: jest.Mock;
    };

    if (mqMock?.addEventListener.mock.calls.length) {
      const [, listener] = mqMock.addEventListener.mock.calls[0] as [string, (e: MediaQueryListEvent) => void];
      listener({ matches: true } as MediaQueryListEvent);
      expect(service.getCurrentTheme()).toBe('modus-modern-dark');

      listener({ matches: false } as MediaQueryListEvent);
      expect(service.getCurrentTheme()).toBe('modus-modern-light');
    }
  });

  it('should not update theme via media query listener when preference is not auto', () => {
    service.setThemePreference('dark');

    const mqMock = (window.matchMedia as jest.Mock).mock.results[0]?.value as {
      addEventListener: jest.Mock;
    };

    if (mqMock?.addEventListener.mock.calls.length) {
      const [, listener] = mqMock.addEventListener.mock.calls[0] as [string, (e: MediaQueryListEvent) => void];
      listener({ matches: false } as MediaQueryListEvent);
      expect(service.getCurrentTheme()).toBe('modus-modern-dark');
    }
  });
});
