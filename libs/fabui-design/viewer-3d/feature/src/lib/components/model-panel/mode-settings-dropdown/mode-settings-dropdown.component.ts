import { ChangeDetectionStrategy, Component, input, output, ElementRef, inject, DestroyRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ModusWcSwitchComponent,
  ModusWcIconComponent,
  ModusWcInputLabelComponent,
  ModusWcButtonGroup,
  ModusWcButton,
} from '@hcworkspace/fabui-design/ui-components';
import { ModeSettingsOverride, SelectionMode, ViewerStateConfig } from '@hcworkspace/fabui-design/shared/data-access';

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

  overrideChanged = output<ModeSettingsOverride>();
  closed = output<void>();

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

  private emitUpdate(partial: Partial<ModeSettingsOverride>): void {
    this.overrideChanged.emit({ ...this.currentOverride(), ...partial });
  }
}
