import { browser, by, ElementFinder } from "protractor";
import { browserWaitUntilElementIsClickable } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';
import { CreateCostLibraryPage } from "../../createCostLibrary/pages/create-cost-library.page";
import { async } from "q";
import { protractor } from "protractor/built/ptor";

export class LibrariesPage {
  static timeOut = 120000;

  addCostLibraryButton = browser.element(by.id('new-library-button'));
  allCostLibraryCards = browser.element.all(by.id('cost-library-tile-view-card'));
  allCostLibraryCardNames = browser.element.all(by.id('cost-library-card-name'));
  moreMenusOnLibraryCard = browser.element(by.id('cost-library-more-menuSvg'));
  allCostLibraryMoreMenuButtons = browser.element.all(by.id('cost-library-more-menuButton'));
  deleteCostLibraryLink = browser.element(by.id('bsdropdown-noroute-item-Delete'));
  confirmDeleteTextBox = browser.element(by.id('logic-costLibraryDeleteConfirmModal'));
  deleteButton = browser.element(by.id('ok-costLibraryDeleteConfirmModalButton'));

  async deleteAllCostLibraries() {
    const noOfLibraries = await this.allCostLibraryCards.count();
    console.log('noOfLibraries = '+noOfLibraries)
    for(let i = 0; i<= noOfLibraries-1; i++){
      await this.allCostLibraryMoreMenuButtons.get(i).click();
      await this.deleteCostLibraryLink.click();
      await this.confirmDeleteTextBox.sendKeys('delete' + protractor.Key.ENTER);
    }
  }

  getRequiredCostLibrary(costLibraryName: string): ElementFinder { return browser.element(by.cssContainingText('[id=cost-library-card-name]', costLibraryName)); }

  async clickAddCostLibraryButton() {
    const createCostLibrarypage = new CreateCostLibraryPage();

    await this.addCostLibraryButton.click();
    await browserWaitUntilElementIsClickable(createCostLibrarypage.createButton, LibrariesPage.timeOut);
  }

  async isCostLibraryCreated(libraryName: string) {
    const allCostLibrariesWithSameName = await this.allCostLibraryCards.filter(async (costLibraryCard) => {
      const costLibraryName = await costLibraryCard.getText();
      return costLibraryName === libraryName;
    }).first();
    if(allCostLibrariesWithSameName.length > 0){
      return true;
    }else{
      return false;
    }
  }

  async clickOnCostLibrary(libraryName: string) {
    await this.allCostLibraryCards.filter(async (costLibraryCard) => {
      const costLibraryName = await costLibraryCard.getText();
      return costLibraryName === libraryName;
    }).first().click();
  }
}
