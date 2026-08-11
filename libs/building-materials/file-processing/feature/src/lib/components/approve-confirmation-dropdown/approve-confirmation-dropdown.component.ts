import { Component, input, output, viewChild, ChangeDetectionStrategy } from '@angular/core';
import { ModusWcAlert, ModusWcButton, ModusWcDropdownMenu, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-approve-confirmation-dropdown',
  imports: [ModusWcDropdownMenu, ModusWcButton, ModusWcIcon, ModusWcAlert],
  templateUrl: './approve-confirmation-dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './approve-confirmation-dropdown.component.scss',
})
export class ApproveConfirmationDropdownComponent {
  readonly buttonText = input('Approve');
  readonly buttonIcon = input('check_circle_outlined');
  readonly disabled = input(false);
  readonly isSaving = input(false);

  readonly cancel = output<void>();
  readonly confirm = output<void>();

  private readonly dropdown = viewChild<ModusWcDropdownMenu>('dropdown');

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
