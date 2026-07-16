import { Injectable, signal, inject, WritableSignal } from '@angular/core';
import { ThemeService } from '@hcworkspace/fabui-design/shared/util';

/**
 * Tracks the current light/dark theme for the federated 3D viewer. The viewer
 * component reads {@link currentTheme} and pushes it through the contract's
 * display options; the federated remote auto-detects background color from the
 * document's `data-theme`, so no DOM manipulation is needed here.
 *
 * (The former tarball-era DOM-munging — panel style overrides, gradient
 * removal observers targeting `tc-fab-viewer-3d` — was removed in the FAB-563
 * decommission; that element no longer exists.)
 */
@Injectable({ providedIn: 'root' })
export class ViewerThemeService {
  private readonly themeService = inject(ThemeService);

  /** Current theme pushed to the federated viewer. */
  readonly currentTheme: WritableSignal<'light' | 'dark'> = signal<'light' | 'dark'>(
    this.themeService.isDarkMode() ? 'dark' : 'light'
  );

  /** Re-read the document theme into {@link currentTheme}; call when `data-theme` flips. */
  refreshFromDocument(): void {
    this.currentTheme.set(this.themeService.isDarkMode() ? 'dark' : 'light');
  }
}
