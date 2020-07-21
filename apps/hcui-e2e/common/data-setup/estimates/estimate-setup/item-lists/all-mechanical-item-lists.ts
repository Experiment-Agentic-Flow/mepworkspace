import { ItemListsHandler } from '../../../../handlers/item-lists-handler';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';
import { ItemList } from './item-list';

export class AllMechanicalItemLists {
  constructor(mechanicalItemLists?: AllMechanicalItemLists) {
    if (mechanicalItemLists != null) {
      this.ItemLists = mechanicalItemLists.ItemLists;
    }
  }

  ItemLists: ItemList[] = new ItemListsHandler().GetAllItemLists(CompanySettingsResources.Mechanical);
}

