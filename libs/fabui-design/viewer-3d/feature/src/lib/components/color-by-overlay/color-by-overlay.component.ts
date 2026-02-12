import {
  Component,
  input,
  output,
  signal,
  computed,
  ElementRef,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcButton } from '@hcworkspace/fabui-design/ui-components';
import { ColorByMode } from '../model-panel/appearance-tab/appearance.models';

/** Human-readable labels for each color-by mode */
const COLOR_BY_LABELS: Record<ColorByMode, string> = {
  default: 'Default',
  assemblies: 'Assemblies',
  workPackages: 'WP',
  status: 'Status',
};

/** All available color-by modes in display order */
const COLOR_BY_OPTIONS: ColorByMode[] = ['default', 'assemblies', 'workPackages', 'status'];

@Component({
  selector: 'fabui-color-by-overlay',
  standalone: true,
  imports: [CommonModule, ModusWcButton],
  host: {
    '[class.mobile]': 'isMobile()',
  },
  template: `
    <div class="color-by-overlay">
      <!-- Menu (drop-down on desktop, drop-up on mobile) -->
      @if (menuOpen()) {
        <div class="dropup-menu" role="listbox" aria-label="Color by options">
          @for (option of options; track option) {
            <button
              type="button"
              class="dropup-item"
              role="option"
              [class.active]="option === colorByMode()"
              [attr.aria-selected]="option === colorByMode()"
              (click)="selectOption(option)">
              {{ getLabel(option) }}
            </button>
          }
        </div>
      }

      <!-- Trigger button (larger on mobile) -->
      <modus-wc-button
        variant="outlined"
        [size]="isMobile() ? 'sm' : 'xs'"
        color="primary"
        [attr.aria-expanded]="menuOpen()"
        aria-haspopup="listbox"
        aria-label="Color by mode"
        (buttonClick)="toggleMenu()">
        <i class="modus-icons btn-icon" aria-hidden="true">palette</i>
        {{ activeLabel() }}
        <i class="modus-icons caret-icon" aria-hidden="true">
          {{ menuOpen() ? (isMobile() ? 'caret_up' : 'caret_down') : (isMobile() ? 'caret_down' : 'caret_up') }}
        </i>
      </modus-wc-button>
    </div>
  `,
  styleUrl: './color-by-overlay.component.scss',
})
export class ColorByOverlayComponent {
  // ── Inputs / Outputs ──────────────────────────────────────────────
  colorByMode = input<ColorByMode>('default');
  isMobile = input<boolean>(false);
  colorByModeChanged = output<ColorByMode>();

  // ── Internal state ────────────────────────────────────────────────
  menuOpen = signal(false);

  /** Ordered list of selectable modes */
  readonly options = COLOR_BY_OPTIONS;

  /** Label shown on the button for the current mode */
  activeLabel = computed(() => COLOR_BY_LABELS[this.colorByMode()]);

  constructor(private elementRef: ElementRef) {}

  /** Return the human-readable label for a mode */
  getLabel(mode: ColorByMode): string {
    return COLOR_BY_LABELS[mode];
  }

  /** Toggle the drop-up menu open/closed */
  toggleMenu(): void {
    this.menuOpen.update(v => !v);
  }

  /** Select a color-by option and close the menu */
  selectOption(mode: ColorByMode): void {
    this.menuOpen.set(false);
    if (mode !== this.colorByMode()) {
      this.colorByModeChanged.emit(mode);
    }
  }

  /** Close the menu when clicking outside */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.menuOpen() && !this.elementRef.nativeElement.contains(event.target)) {
      this.menuOpen.set(false);
    }
  }

  /** Close the menu on Escape */
  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
    }
  }
}
