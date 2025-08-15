import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { Observable } from 'rxjs';

/**
 * `ContactsApi` - Defines state and operations that are exposed as part of the libraries public interface
 */
export abstract class ContactsApi {
  /**
   * Emits the value indicating busy saving or deleting a contact.
   */
  isBusy$: Observable<boolean>;

  /**
   * The value indicating the panel is open.
   */
  isPanelOpen$: Observable<boolean>;

  /**
   * Close create contacts panel.
   */
  abstract closePanel(): void;

  /**
   * Save the contact.
   */
  abstract saveContact(contact: Contact): void;
}
