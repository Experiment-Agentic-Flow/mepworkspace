import { browser, by, ElementFinder } from "protractor";

export enum TakeoffLists {
  PVCDWVSCH40SolventCement = "PVC, DWV, SCH 40, Solvent Cement",
  CastIronDWVServiceWeightGasket = "Cast Iron, DWV, Service Weight, Gasket",
  CopperTypeL955Solder = "Copper, Type L, 95/5 Solder",
  CastIronDWVClass100NoHub = "Cast Iron, DWV, Class 100, No-Hub",
  ABSDWVSCH40SolventCement = "ABS, DWV, SCH 40, Solvent Cement",
  CastIronBlack250Thread = "Cast Iron, Black, 250#, Thread",
  CarbonSteelGalvStdWtGroove = "Carbon Steel, Galv, Std Wt, Groove",
  PVCDWVSDR35Gasket = "PVC, DWV, SDR35, Gasket",
  CopperTypeLPress = "Copper, Type L, Press",
  MalleableIronBlack150ThreadGalvStdWtGroove = "Malleable Iron, Black, 150#, Thread, Galv, Std Wt, Groove"
};
export class TakeoffListsPage {
  takeoffListsLink = browser.element(by.id('Takeoff Lists'));
  takeoffListsList = browser.element(by.id('main-content')).element(by.css('[class="item-manager"]')).element(by.css('[class="list-items"]'));
  allTakeoffLists = this.takeoffListsList.all(by.css('[class^="list-item list-item-card"]'));

  async clickTakeoffList(requiredTakeoffList: TakeoffLists): Promise<void> {
    return this.allTakeoffLists.filter(async(takeoffList)=>{
      return await takeoffList.getText().then((takeoffListDescription)=>
      {
        return takeoffListDescription == requiredTakeoffList;
      })
    }).first().click();
  }

  async getNumberOfTakeoffLists(): Promise<number> {
    return await this.allTakeoffLists.count();
  }

  async getDescriptionOfAllTakeoffLists(): Promise<string[]> {
    const takeoffListsDescriptions: string[] = [];
    const noOfDisplayedTakeoffLists = await this.getNumberOfTakeoffLists();

    for(let i=0; i<=noOfDisplayedTakeoffLists-1; i++){
      const takeoffListDescription = await this.allTakeoffLists.get(i).getText();
      takeoffListsDescriptions.push(takeoffListDescription);
    }

    return takeoffListsDescriptions;
  }
}