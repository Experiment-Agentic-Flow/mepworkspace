import { ContactDetailsViewModel } from './contact-details.model';

export interface SupplierDetailsViewModel {
  supplierName: string;
  contactDetailsList: ContactDetailsViewModel[];
  thumbnailURL: string;
  addressLineList: string[];
  postcode: string;
}
