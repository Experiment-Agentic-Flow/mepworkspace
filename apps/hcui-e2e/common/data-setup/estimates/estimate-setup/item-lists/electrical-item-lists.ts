import { ItemListsHandler } from '../../../../handlers/item-lists-handler';
import * as CompanySettingsResources from '../../../../resources/company-settings/company-settings.resources.json';
import { ItemList } from './item-list';

export class ElectricalItemLists {
  constructor(electricalItemLists?: ElectricalItemLists) {
    if (electricalItemLists != null) {
      this.ItemLists = electricalItemLists.ItemLists;
    }
  }

  ItemLists: ItemList[] = new ItemListsHandler().GetItemLists(CompanySettingsResources.Electrical);
}
