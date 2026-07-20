import { UnitSearchProvider } from '@hcworkspace/ecui/ui-common';

export class UnitCustomEditor {
  dataTypeId: string;
  unitSearchProvider: UnitSearchProvider = new UnitSearchProvider();
  translations: { [key: string]: string } = { placeholder: '' };
  showingDropdown = false;
}
