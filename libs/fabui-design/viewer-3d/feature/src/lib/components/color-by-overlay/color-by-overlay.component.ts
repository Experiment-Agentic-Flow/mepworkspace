import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModusWcSelectComponent } from '@hcworkspace/fabui-design/ui-components';
import { ColorByMode } from '../model-panel/appearance-tab/appearance.models';

/**
 * Positioning mode for the color-by overlay relative to the viewer toolbars.
 * - 'default': top-left corner, enough room to sit beside the floating toolbar
 * - 'below-toolbar': shifted down to clear the main floating toolbar
 * - 'below-contextual': shifted further down to also clear the contextual
 *   toolbar that stacks beneath the main one on narrower viewports
 */
export type ColorByPositionMode = 'default' | 'below-toolbar' | 'below-contextual';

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
    '[class.below-toolbar]': "positionMode() === 'below-toolbar'",
    '[class.below-contextual]': "positionMode() === 'below-contextual'",
  },
  templateUrl: './color-by-overlay.component.html',
  styleUrl: './color-by-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ColorByOverlayComponent {
  colorByMode = input<ColorByMode>('default');
  positionMode = input<ColorByPositionMode>('default');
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
