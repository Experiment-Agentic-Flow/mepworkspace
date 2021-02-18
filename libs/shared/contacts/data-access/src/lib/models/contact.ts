import { Address } from './../../../../../ui/src/lib/components/inputs/address/address.model';
export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  address?: Address;
}
