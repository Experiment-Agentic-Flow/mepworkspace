import { Site } from '@hcworkspace/shared/sites/data-access';
import { Contact } from '@hcworkspace/shared/contacts/data-access';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  status: string;
  supplier: string;
  description: string;
  dateRequired: Date;
  creationDate: Date;
  internalNotes: string;
  externalNotes: string;
  contact: Contact;
  site: Site;
}
