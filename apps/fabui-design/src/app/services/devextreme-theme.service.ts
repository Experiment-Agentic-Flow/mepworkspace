import { Injectable, inject } from '@angular/core';
import { ThemeService } from '@hcworkspace/fabui-design/shared/util';

@Injectable({ providedIn: 'root' })
export class DevExtremeThemeService {
  private readonly THEME_LINK_ID = 'dx-theme-link';
  private themeService = inject(ThemeService);

  constructor() {
    // Subscribe to theme changes and load appropriate DevExtreme theme
    this.themeService.observeTheme().subscribe(theme => {
      this.loadDevExtremeTheme(theme.includes('dark'));
    });
    
    // Load initial theme
    this.loadDevExtremeTheme(this.themeService.isDarkMode());
  }

  private loadDevExtremeTheme(isDark: boolean): void {
    // Set DevExtreme theme attribute (required for proper theming)
    const themeName = isDark ? 'material.blue.dark' : 'material.blue.light';
    document.documentElement.setAttribute('dx-theme', themeName);
    document.body.setAttribute('dx-theme', themeName);

    // Remove existing theme link if present
    const existingLink = document.getElementById(this.THEME_LINK_ID);
    if (existingLink) {
      existingLink.remove();
    }

    // Create new link element for DevExtreme theme
    const link = document.createElement('link');
    link.id = this.THEME_LINK_ID;
    link.rel = 'stylesheet';
    link.type = 'text/css';
    
    // Load the appropriate theme CSS file from assets
    // Use absolute path for consistency
    link.href = isDark 
      ? '/assets/devextreme/dx.material.blue.dark.css'
      : '/assets/devextreme/dx.material.blue.light.css';
    
    // Wait for the link to load before continuing
    link.onload = () => {
      // Force DevExtreme to reapply theme
      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        // Trigger resize to force DataGrid to re-render with new theme
        window.dispatchEvent(new Event('resize'));
        
        // Also try to find and refresh any DataGrid instances
        const dataGrids = document.querySelectorAll('dx-data-grid, .dx-datagrid');
        dataGrids.forEach((grid: any) => {
          // Try to access DevExtreme instance if available
          if (grid.instance && typeof grid.instance.repaint === 'function') {
            grid.instance.repaint();
          }
        });
      });
    };
    
    // Insert into head - insert after dx.common.css if it exists
    const dxCommonLink = document.querySelector('link[href*="dx.common.css"]');
    if (dxCommonLink && dxCommonLink.nextSibling) {
      dxCommonLink.parentNode?.insertBefore(link, dxCommonLink.nextSibling);
    } else if (dxCommonLink) {
      dxCommonLink.parentNode?.appendChild(link);
    } else {
      // Insert at the end of head
      document.head.appendChild(link);
    }
  }
}

