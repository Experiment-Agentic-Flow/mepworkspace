import { environment } from '../../environments/environment';
import { ContactsConfig } from '@hcworkspace/shared/contacts/data-access';

export const contactsConfig: ContactsConfig = {
  contactsURI: environment.contactsURI
};
