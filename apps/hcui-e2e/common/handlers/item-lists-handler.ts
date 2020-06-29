import { System } from '../data-setup/estimates/estimate-setup/systems/system';
import * as CompanySettingsResources from '../resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../resources/estimates/estimate-setup/systems/systems.resources.json';
import * as ItemListsResources from '../resources/estimates/estimate-setup/item-lists/item-lists.resources.json';

export class ItemListsHandler {
  constructor() {}

  public GetItemLists(industry: string) {
    const systems: System[] = [];

    if (industry === CompanySettingsResources.Electrical) {
      const electricalItemLists: string[] = [ItemListsResources.EmtConduitWSteelSetScrewFittings];
      for (let e = 0; e < electricalItemLists.length; e++) {
        systems.push(new System({ Name: electricalItemLists[e] }));
      }
    } else {
      const mechanicalItemLists: string[] = [
        ItemListsResources.AbsDwvSch40SolventCement,
        ItemListsResources.CastIronDwvClass100NoHub,
        ItemListsResources.CastIronDwvServiceWeightGasket,
        ItemListsResources.CopperDwvTypeL5050Solder,
        ItemListsResources.PvcDwvSch40SolventCement
      ];
      for (let m = 0; m < mechanicalItemLists.length; m++) {
        systems.push(new System({ Name: mechanicalItemLists[m] }));
      }
    }
    return systems;
  }
} //  end ItemLisstHandler
