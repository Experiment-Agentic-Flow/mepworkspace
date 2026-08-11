/**
 * Tier 1 leaf — the confirmation dialog shown before a workshop is deleted: workshop name, the
 * cascade-delete warning, and the work-area count impact.
 *
 * Closes the gap the header port left open (see `WorkshopListItemHeaderComponent`'s `deleteWorkshop`
 * output): that leaf emits a plain delete intent with no confirmation step, by design — this modal is
 * the confirmation step, composed by the container in front of it.
 *
 * Copy follows `WORKSHOP_CONFIGURATION_API_CONTRACT.md`'s cascade-delete rule: `DELETE
 * /workshops/{workshopId}` removes the workshop and its work areas, workflows, rules, and exceptions
 * as one operation. `workAreaCount` is the impact-summary number for that cascade, fully resolved
 * upstream — this leaf never derives it.
 *
 * DURABLE: ships to production verbatim. No dependency injection, no service/store/router/HTTP.
 * Follows the same `fabui-modus-wc-modal` shell + `slot="header|content|footer"` pattern as the
 * work-package delete-confirmation dialog (`work-packages-tab.component.html`).
 */
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ModusWcButton } from '@trimble-oss/moduswebcomponents-angular';
import { FabuiModusWcModal } from '@hcworkspace/fabui/shared/common/ui';

@Component({
  selector: 'fabui-workshop-delete-confirm-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FabuiModusWcModal, ModusWcButton],
  templateUrl: './workshop-delete-confirm-modal.component.html',
  styleUrl: './workshop-delete-confirm-modal.component.scss',
})
export class WorkshopDeleteConfirmModalComponent {
  /** Whether the dialog is open. Driven by the container's view state. */
  readonly isOpen = input(false);
  /** The workshop about to be deleted. */
  readonly workshopName = input.required<string>();
  /** Number of work areas that will be removed along with the workshop. Resolved upstream. */
  readonly workAreaCount = input.required<number>();

  /** Confirm clicked. */
  readonly delete = output<void>();
  /** Cancel clicked, or the modal dismissed (Esc / backdrop). */
  readonly cancel = output<void>();

  protected onModalClose(): void {
    this.cancel.emit();
  }
}
