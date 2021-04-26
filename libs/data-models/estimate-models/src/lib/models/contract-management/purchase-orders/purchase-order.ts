import { Site } from '../sites/site';
import { Contact } from '../contacts/contact';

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
