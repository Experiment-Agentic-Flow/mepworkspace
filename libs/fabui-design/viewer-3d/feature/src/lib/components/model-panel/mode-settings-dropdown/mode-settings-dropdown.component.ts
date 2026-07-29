import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  ElementRef,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcSwitchComponent,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
  ModusWcButtonGroup,
  ModusWcButton,
} from '@hcworkspace/fabui-design/ui-components';
import { ModeSettingsOverride, SelectionMode, ViewerStateConfig } from '@hcworkspace/fabui-design/shared/data-access';

interface DimensionLegendItem {
  color: string;
  label: string;
}

const DIMENSION_LEGEND_ITEMS: DimensionLegendItem[] = [
  { color: '#e91e8c', label: 'End-to-end (pink)' },
  { color: '#2e7d32', label: 'Center-to-center (green)' },
  { color: '#0063a3', label: 'Bounding box XYZ' },
  { color: '#6a6e79', label: 'Parallel spacing' },
];

@Component({
  selector: 'fabui-mode-settings-dropdown',
  standalone: true,
  imports: [
    CommonModule,
    ModusWcSwitchComponent,
    ModusWcIconComponent,
    ModusWcInputLabelComponent,
    ModusWcButtonGroup,
    ModusWcButton,
  ],
  templateUrl: './mode-settings-dropdown.component.html',
  styleUrl: './mode-settings-dropdown.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModeSettingsDropdownComponent implements OnDestroy {
  private readonly elRef = inject(ElementRef);

  isOpen = input.required<boolean>();
  currentOverride = input.required<ModeSettingsOverride>();
  stateDefaults = input.required<ViewerStateConfig>();

  /** When true, shows shop-worker measurement / bbox / ghost toggles below mode settings. */
  showShopVisualSettings = input(false);
  shopShowMeasurements = input(false);
  shopShowBoundingBox = input(false);
  shopShowGhosting = input(false);

  overrideChanged = output<ModeSettingsOverride>();
  shopMeasurementsToggled = output<void>();
  shopBoundingBoxToggled = output<void>();
  shopGhostingToggled = output<void>();
  closed = output<void>();

  readonly legendOpen = signal(false);
  readonly legendItems = DIMENSION_LEGEND_ITEMS;

  private readonly onPointerDown = (ev: Event) => {
    if (!this.isOpen()) return;
    if ('isTrusted' in ev && ev.isTrusted === false) return;
    for (const node of ev.composedPath()) {
      if (node === this.elRef.nativeElement) return;
    }
    this.closed.emit();
  };

  private readonly onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape' && this.isOpen()) {
      this.closed.emit();
    }
  };

  constructor() {
    document.addEventListener('pointerdown', this.onPointerDown, true);
    document.addEventListener('keydown', this.onKeyDown);
  }

  ngOnDestroy(): void {
    document.removeEventListener('pointerdown', this.onPointerDown, true);
    document.removeEventListener('keydown', this.onKeyDown);
  }

  onColorizeToggle(): void {
    this.emitUpdate({ colorize: !this.currentOverride().colorize });
  }

  onTagsToggle(): void {
    this.emitUpdate({ showTags: !this.currentOverride().showTags });
  }

  onSelectionModeChange(mode: SelectionMode): void {
    if (this.currentOverride().selectionMode === mode) return;
    this.emitUpdate({ selectionMode: mode });
  }

  onShopMeasurementsToggle(): void {
    this.shopMeasurementsToggled.emit();
  }

  onShopBoundingBoxToggle(): void {
    this.shopBoundingBoxToggled.emit();
  }

  onShopGhostingToggle(): void {
    this.shopGhostingToggled.emit();
  }

  toggleLegend(): void {
    this.legendOpen.update((open) => !open);
  }

  private emitUpdate(partial: Partial<ModeSettingsOverride>): void {
    this.overrideChanged.emit({ ...this.currentOverride(), ...partial });
  }
}
