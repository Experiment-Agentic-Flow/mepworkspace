import { Component, input, output, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { ModusWcButton, ModusWcDropdownMenu, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-continue-confirmation-dropdown',
  imports: [ModusWcDropdownMenu, ModusWcButton, ModusWcIcon],
  templateUrl: './continue-confirmation-dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './continue-confirmation-dropdown.component.scss',
})
export class ContinueConfirmationDropdownComponent {
  private readonly dropdown = viewChild<ModusWcDropdownMenu>('dropdown');
  readonly buttonText = input('Continue');
  readonly buttonIcon = input('arrow_next');
  readonly disabled = input(false);
  readonly isSaving = input(false);

  readonly cancel = output<void>();
  readonly confirm = output<void>();

  onCancel(): void {
    this.closeDropdown();
    this.cancel.emit();
  }

  onConfirm(): void {
    this.closeDropdown();
    this.confirm.emit();
  }

  private closeDropdown(): void {
    const element = this.dropdown();
    if (element) {
      element.menuVisible = false;
    }
  }
}
