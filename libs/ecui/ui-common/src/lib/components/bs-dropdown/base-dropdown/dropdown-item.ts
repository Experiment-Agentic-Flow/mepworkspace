import { BsBaseItem } from './bs-base-item';

export class DropdownItem extends BsBaseItem {
  // DropdownItem supports these in lieu of key
  // Can't use link for routerLink since string has function of same name
  url: string;
  // Action
  action: () => void;
}
