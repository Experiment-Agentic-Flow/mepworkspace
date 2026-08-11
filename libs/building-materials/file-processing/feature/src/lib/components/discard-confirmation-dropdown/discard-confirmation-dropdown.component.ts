import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input, output, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { ModusWcButton, ModusWcDropdownMenu, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

export type DiscardDropdownVariant = 'cancel' | 'back';

@Component({
  selector: 'mep-discard-confirmation-dropdown',
  imports: [NgTemplateOutlet, ModusWcDropdownMenu, ModusWcButton, ModusWcIcon],
  templateUrl: './discard-confirmation-dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './discard-confirmation-dropdown.component.scss',
})
export class DiscardConfirmationDropdownComponent {
  readonly variant = input<DiscardDropdownVariant>('cancel');
  readonly customClass = input<string>('');

  readonly keepEditing = output<void>();
  readonly discard = output<void>();

  private readonly dropdown = viewChild<ModusWcDropdownMenu>('dropdown');

  readonly title = 'Discard changes';

  readonly message = computed(() =>
    this.variant() === 'back'
      ? 'Are you sure you want to go back? All entered data will be discarded.'
      : 'Are you sure you want to cancel? All entered data will be discarded.'
  );

  onKeepEditing(): void {
    this.closeDropdown();
    this.keepEditing.emit();
  }

  onDiscard(): void {
    this.closeDropdown();
    this.discard.emit();
  }

  private closeDropdown(): void {
    const element = this.dropdown();
    if (element) {
      element.menuVisible = false;
    }
  }
}
