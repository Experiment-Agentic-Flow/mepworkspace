import { ItemListsHandler } from '../../../../handlers/item-lists-handler';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';
import { ItemList } from './item-list';

export class AllElectricalItemLists {
  constructor(electricalItemLists?: AllElectricalItemLists) {
    if (electricalItemLists != null) {
      this.ItemLists = electricalItemLists.ItemLists;
    }
  }

  ItemLists: ItemList[] = new ItemListsHandler().GetAllItemLists(CompanySettingsResources.Electrical);
}
