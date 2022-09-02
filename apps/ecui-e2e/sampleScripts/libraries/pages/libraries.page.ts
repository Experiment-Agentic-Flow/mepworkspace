import { browser, by, element } from "protractor";
import { browserWaitUntilElementIsClickable } from '../../../../../common_e2e_files/utils/browser-wait-helper.util';
import { CreateCostLibraryPage } from "../../createCostLibrary/pages/create-cost-library.page";
import { async } from "q";
import { protractor } from "protractor/built/ptor";

export class LibrariesPage {

  static timeout = 120000;

  addCostLibraryButton = element(by.id('new-library-button'));
  allCostLibraryCards = element.all(by.id('cost-library-tile-view-card'));
  allCostLibraryCardNames = element.all(by.id('cost-library-card-name'));
  moreMenusOnLibraryCard = element(by.id('cost-library-more-menuSvg'));
  allCostLibraryMoreMenuButtons = element.all(by.id('cost-library-more-menuButton'));
  deleteCostLibraryLink = element(by.id('bsdropdown-noroute-item-Delete'));
  confirmDeleteTextBox = element(by.id('logic-costLibraryDeleteConfirmModal'));
  deleteButton = element(by.id('ok-costLibraryDeleteConfirmModalButton'));
  firstCostLibraryCardName = element.all(by.id('cost-library-card-name')).get(0);

  public async deleteAllCostLibraries() {
    
    const noOfLibraries = await this.allCostLibraryCards.count();

    for (let i = 0; i<= noOfLibraries-1; i++) {
      
      // always want to click delete for the first record not i 
      // since the second time through the loop there might not be a second record 
      // since you deleted the first one there may not be a second one
      await this.allCostLibraryMoreMenuButtons.get(0).click();

      await this.deleteCostLibraryLink.click();

      await this.confirmDeleteTextBox.sendKeys('delete' + protractor.Key.ENTER);

    };

    //await browser.sleep(1000);

  };

  public async clickAddCostLibraryButton() {
    
    const createCostLibrarypage = new CreateCostLibraryPage();

    await this.addCostLibraryButton.click();

    await browserWaitUntilElementIsClickable(createCostLibrarypage.createButton, LibrariesPage.timeout);

  };

  public async clickOnCostLibrary(libraryName: string) {

    await this.allCostLibraryCards.filter(async (costLibraryCard) => {

      const costLibraryName = await costLibraryCard.getText();

      return costLibraryName === libraryName;

    }).first().click();

  };

  public async getTextFirstCostLibraryCardName(): Promise<string> {
    
    let result = await this.firstCostLibraryCardName.getText();

    return result;
    
  };

}; // end LibrariesPage
