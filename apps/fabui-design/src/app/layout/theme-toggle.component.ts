import { Component, inject, signal, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { ThemeService } from '@hcworkspace/fabui-design/shared/util';

@Component({
  selector: 'fabui-theme-toggle',
  standalone: true,
  imports: [CommonModule, ModusWcButton],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <modus-wc-tooltip [text]="tooltipText()">
      <modus-wc-button
        shape="circle"
        variant="icon"
        color="tertiary"
        size="md"
        (buttonClick)="toggleTheme()"
        [attr.aria-label]="tooltipText()">
        <i class="modus-icons">{{ isDark() ? 'light_mode' : 'dark_mode' }}</i>
      </modus-wc-button>
    </modus-wc-tooltip>
  `,
  styles: [`
    :host {
      display: inline-flex;
      align-items: center;
    }
    
    modus-wc-button {
      --modus-wc-button-icon-color: var(--modus-wc-color-base-content, #171c1e);
    }
  `]
})
export class ThemeToggleComponent {
  private themeService = inject(ThemeService);
  
  isDark = signal(this.themeService.isDarkMode());
  tooltipText = signal(this.isDark() ? 'Switch to light mode' : 'Switch to dark mode');

  constructor() {
    // Subscribe to theme changes
    this.themeService.observeTheme().subscribe(() => {
      const dark = this.themeService.isDarkMode();
      this.isDark.set(dark);
      this.tooltipText.set(dark ? 'Switch to light mode' : 'Switch to dark mode');
    });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
