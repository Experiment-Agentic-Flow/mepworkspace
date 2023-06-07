import { CorrespondenceContacts } from "./correspondence-contacts.model";

export class CorrespondenceGrid{
  id!: number;
  type!: string;
  typeValue!: boolean;
  selectedFrequency!: string;
  selectedContacts!: CorrespondenceContacts[];
}
