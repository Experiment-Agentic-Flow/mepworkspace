import { ChangeDetectionStrategy, Component, input, output, ElementRef, HostListener, inject } from '@angular/core';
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
export class ModeSettingsDropdownComponent {
  private readonly elRef = inject(ElementRef);

  isOpen = input.required<boolean>();
  currentOverride = input.required<ModeSettingsOverride>();
  stateDefaults = input.required<ViewerStateConfig>();

  overrideChanged = output<ModeSettingsOverride>();
  closed = output<void>();

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.isOpen()) return;
    const clickedInside = this.elRef.nativeElement.contains(event.target);
    if (!clickedInside) {
      this.closed.emit();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isOpen()) {
      this.closed.emit();
    }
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
