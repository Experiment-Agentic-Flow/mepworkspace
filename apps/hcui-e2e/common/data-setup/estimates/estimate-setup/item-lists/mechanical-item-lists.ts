import { ItemListsHandler } from '../../../../handlers/item-lists-handler';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';
import { ItemList } from './item-list';

export class MechanicalItemLists {
  constructor(mechanicalItemLists?: MechanicalItemLists) {
    if (mechanicalItemLists != null) {
      this.ItemLists = mechanicalItemLists.ItemLists;
    }
  }

  ItemLists: ItemList[] = new ItemListsHandler().GetItemLists(CompanySettingsResources.Mechanical);
}

