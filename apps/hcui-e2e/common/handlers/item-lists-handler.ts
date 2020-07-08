import { System } from '../data-setup/estimates/estimate-setup/systems/system';
import * as CompanySettingsResources from '../resources/company-settings/company-settings.resources.json';
import * as SystemsResources from '../resources/estimates/estimate-setup/systems/systems.resources.json';
import * as ItemListsResources from '../resources/estimates/estimate-setup/item-lists/item-lists.resources.json';

export class ItemListsHandler {
  constructor() {}

  public GetItemLists(industry: string, allFields?: boolean) {
    const systems: System[] = [];

    if (industry === CompanySettingsResources.Electrical) {
      const electricalItemLists: string[] = [ItemListsResources.EMTConduitwSteelSetScrewFittings];
      for (let e = 0; e < electricalItemLists.length; e++) {
        systems.push(new System({ Name: electricalItemLists[e] }));
      }
    } else if (industry === CompanySettingsResources.Mechanical) {
      const mechanicalItemLists: string[] = [
        ItemListsResources.ABSDWVSCH40SolventCement,
        ItemListsResources.CastIronDWVClass100NoHub,
        ItemListsResources.CastIronDWVServiceWeightGasket,
        ItemListsResources.CopperDWVTypeL5050Solder,
        ItemListsResources.PVCDWVSCH40SolventCement
      ];
      for (let m = 0; m < mechanicalItemLists.length; m++) {
        systems.push(new System({ Name: mechanicalItemLists[m] }));
      }
    }
    return systems;
  }

  public GetAllItemLists(industry: string) {
    const systems: System[] = [];

    if (industry === CompanySettingsResources.Electrical) {
      // Note: this will grow over time
      const allElectricalItemLists: string[] = [ItemListsResources.EMTConduitwSteelSetScrewFittings];
      for (let e = 0; e < allElectricalItemLists.length; e++) {
        systems.push(new System({ Name: allElectricalItemLists[e] }));
      }
    } else if (industry === CompanySettingsResources.Mechanical) {      
      const allMechanicalItemLists: string[] = [
        ItemListsResources.ABSDWVSCH40SolventCement,
        ItemListsResources.ACRCopperTypeLSilfos,
        ItemListsResources.CPVCCTSSCH80SolventCement,
        ItemListsResources.CarbonSteelGalvStdWtGroove,
        ItemListsResources.CarbonSteelStdWtButtWeld,
        ItemListsResources.CarbonSteelStdWtGroove,
        ItemListsResources.CarbonSteelXHButtWeld,
        ItemListsResources.CastIronBlack125Thread,
        ItemListsResources.CastIronBlack250Thread,
        ItemListsResources.CastIronDWVClass100NoHub,
        ItemListsResources.CastIronDWVServiceWeightGasket,
        ItemListsResources.CopperDWVTypeL5050Solder,
        ItemListsResources.CopperTypeL955Solder,
        ItemListsResources.CopperTypeLPress,
        ItemListsResources.ForgedSteel3000SocketWeld,
        ItemListsResources.ForgedSteel3000Thread,
        ItemListsResources.MallableIronGalv150Thread,
        ItemListsResources.MalleableIronBlack150Thread,
        ItemListsResources.PEXCrimpExpansionRingBrassFittings,
        ItemListsResources.PEXCrimpExpansionRingPlasticFittings,
        ItemListsResources.PVCDWVSCH40SolventCement,
        ItemListsResources.PVCDWVSDR35Gasket,
        ItemListsResources.PVCSCH40SolventCement,
        ItemListsResources.PVCSCH80SolventCement,
        ItemListsResources.Pipe,
        ItemListsResources.StainlessSteelSch10ButtWeld,
        ItemListsResources._3300CastInPlaceConcrete
      ];
      for (let m = 0; m < allMechanicalItemLists.length; m++) {
        systems.push(new System({ Name: allMechanicalItemLists[m] }));
      }
    }
    return systems;
  }
} //  end ItemListsHandler
