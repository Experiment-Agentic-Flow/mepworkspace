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
  MalleableIronBlack150ThreadGalvStdWtGroove = "Malleable Iron, Black, 150#, Thread, Galv, Std Wt, Groove",
  TEST = "TEST"
};
export class TakeoffListsPage {
  takeoffListsLink = browser.element(by.id('Takeoff Lists'));
  takeoffListsTitle = browser.element(by.id('takeoffLists')).element(by.id('gridTitle'));
  takeoffListsGridView = browser.element(by.id('takeoffLists'));
  takeoffListsGrid = this.takeoffListsGridView.element(by.id('gridItems'));
  allTakeoffLists = this.takeoffListsGrid.all(by.css('[class^="grid-item grid-item-card"]'));
  editNameButton = browser.element(by.id('editNameButton'));
  deleteButton = browser.element(by.id('deleteButton'));
  createTakeoffListPopUp = browser.element(by.css('[class^="dx-overlay-content dx-popup-normal"]'));
  
  private getRequiredTakeoffListCard(requiredTakeoffList: TakeoffLists): ElementFinder { return browser.element(by.css('[data-test-item-text="' + requiredTakeoffList + '"]')); }

  async isTakeoffListDisplayed(takeoffListName: TakeoffLists): Promise<boolean> {
    return await this.getRequiredTakeoffListCard(takeoffListName).isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async clickTakeoffList(requiredTakeoffList: TakeoffLists): Promise<void> {
    const cardItem = await this.getRequiredTakeoffListCard(requiredTakeoffList);
    await cardItem.click();
  }

  async getNumberOfTakeoffLists(): Promise<number> {
    return await this.allTakeoffLists.count();
  }

  async getDescriptionOfAllTakeoffLists(): Promise<string[]> {
    const takeoffListsDescriptions: string[] = [];
    const noOfTakeoffListsCards = await this.getNumberOfTakeoffLists();

    for (let i = 0; i <= noOfTakeoffListsCards - 1; i++) {
      const takeoffListDescription = await this.allTakeoffLists.get(i).getText();
      takeoffListsDescriptions.push(takeoffListDescription);
    }

    return takeoffListsDescriptions;
  }

  async clickEditNameButton(): Promise<void> {
    await this.editNameButton.click();
  }

  async clickDeleteButton(): Promise<void> {
    await this.deleteButton.click();
  }

  async isEditNameButtonDisplayed(): Promise<boolean> {
    return await this.editNameButton.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }

  async isDeleteButtonDisplayed(): Promise<boolean> {
    return await this.deleteButton.isDisplayed().then(()=>{
      return true;
    },()=>{
      return false;
    })
  }
}