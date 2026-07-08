import { Component, input, output, viewChild } from '@angular/core';
import { ModusWcButton, ModusWcDropdownMenu, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

export type DiscardDropdownVariant = 'cancel' | 'back';

@Component({
  selector: 'mep-discard-confirmation-dropdown',
  imports: [ModusWcDropdownMenu, ModusWcButton, ModusWcIcon],
  templateUrl: './discard-confirmation-dropdown.component.html',
  styleUrl: './discard-confirmation-dropdown.component.scss',
})
export class DiscardConfirmationDropdownComponent {
  readonly variant = input<DiscardDropdownVariant>('cancel');
  readonly customClass = input<string>('');

  readonly keepEditing = output<void>();
  readonly discard = output<void>();

  private readonly dropdown = viewChild('dropdown');

  get title(): string {
    return 'Discard changes';
  }

  get message(): string {
    return this.variant() === 'back'
      ? 'Are you sure you want to go back? All entered data will be discarded.'
      : 'Are you sure you want to cancel? All entered data will be discarded.';
  }

  onKeepEditing(): void {
    this.closeDropdown();
    this.keepEditing.emit();
  }

  onDiscard(): void {
    this.closeDropdown();
    this.discard.emit();
  }

  private closeDropdown(): void {
    const element = this.dropdown() as unknown as { menuVisible: boolean } | undefined;
    if (element) {
      element.menuVisible = false;
    }
  }
}
