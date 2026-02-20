import {
  Component,
  input,
  output,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSelectComponent } from '@hcworkspace/fabui-design/ui-components';
import { ColorByMode } from '../model-panel/appearance-tab/appearance.models';

/** All available color-by modes as select options */
const COLOR_BY_SELECT_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'assemblies', label: 'Assemblies' },
  { value: 'workPackages', label: 'WP' },
  { value: 'status', label: 'Status' },
];

@Component({
  selector: 'fabui-color-by-overlay',
  standalone: true,
  imports: [CommonModule, ModusWcSelectComponent],
  host: {
    '[class.mobile]': 'isMobile()',
  },
  template: `
    <div class="color-by-overlay">
      <modus-wc-select
        aria-label="Color by"
        [options]="selectOptions"
        [value]="colorByMode()"
        [size]="isMobile() ? 'md' : 'sm'"
        (inputChange)="onSelectionChange($event)">
      </modus-wc-select>
    </div>
  `,
  styleUrl: './color-by-overlay.component.scss',
})
export class ColorByOverlayComponent {
  colorByMode = input<ColorByMode>('default');
  isMobile = input<boolean>(false);
  colorByModeChanged = output<ColorByMode>();

  readonly selectOptions = COLOR_BY_SELECT_OPTIONS;

  onSelectionChange(event: Event | InputEvent): void {
    // modus-wc-select emits inputChange (InputEvent); value is on event.target
    const target = (event as InputEvent).target as HTMLSelectElement | null;
    const newMode = (target?.value ?? (event as CustomEvent).detail?.value) as ColorByMode;
    if (newMode && newMode !== this.colorByMode()) {
      this.colorByModeChanged.emit(newMode);
    }
  }
}
