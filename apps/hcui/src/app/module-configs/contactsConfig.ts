import { environment } from '../../environments/environment';
import { ContactsConfig } from '@hcworkspace/contacts/data-access';

export const contactsConfig: ContactsConfig = {
  contactsURI: environment.contactsURI
};
