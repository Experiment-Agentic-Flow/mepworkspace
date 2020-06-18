export interface ContactsDropdownItem {
    id: CreateNewContact,
    name: string
}

export enum CreateNewContact {
    Unknown = 0,
    NewPerson = 1,
    NewCompany = 2,
  }
