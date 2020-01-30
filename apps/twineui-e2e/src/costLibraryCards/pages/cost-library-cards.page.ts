import { element, by } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { LibrariesLandingPageGlobals } from "../../globals/libraries-landing-page-globals";

const costLibraryCreationPage = new CostLibraryCreationPage();

const jsonCLCreationData = require('../../costLibraryCreationWizard/testData/data.json');

export class CostLibraryCardsPage {
  static timeout = 30000;

  addCostLibraryButton = element(by.id("new-library-button"));
  costLibraryCards = element.all(by.id("cost-library-tile-view-card"));
  costLibraryCardNames = element.all(by.id("cost-library-card-name"));
  costLibraryMoreButton = element.all(by.id("cost-library-more-menuButton"));
  costLibrarySnackbar = element(by.css("tr td[class='snacktext']"));
  costLibraryMoreMenu = element.all(by.id("cost-library-more-menuList"));
  costLibraryMoreDelete = element.all(by.css("ul[id='cost-library-more-menuList'] li a[id='bsdropdown-noroute-item-Delete']"));
  costLibraryDeleteConfModal = element(by.id("dialog-costLibraryDeleteConfirmModal"));
  modalDeleteButton = element(by.id("ok-costLibraryDeleteConfirmModalButton"));

  public async clickAddCostLibraryButton(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.addCostLibraryButton, CostLibraryCardsPage.timeout);
    await this.addCostLibraryButton.click();
    await waitForTextToBePresentInElement(costLibraryCreationPage.wizardTitle, jsonCLCreationData.titles.pageTitle);
  };

  public async isAddCostLibraryButtonDisplayed(): Promise<boolean> {
    return await this.addCostLibraryButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getAnyExistingCLName(): Promise<string> {
    return LibrariesLandingPageGlobals.existingCLName = await this.costLibraryCardNames.last().getText();
  };

  public async clickCLMoreButton(): Promise<void> {
    await this.costLibraryMoreButton.last().click();
    await browserWaitUntilVisibilityOf(this.costLibraryMoreMenu.last(), CostLibraryCardsPage.timeout);
  };

  public async clickCLMoreDeleteOption(): Promise<void> {
    await this.costLibraryMoreDelete.last().click();
    await browserWaitUntilVisibilityOf(this.costLibraryDeleteConfModal, CostLibraryCardsPage.timeout);
  };

  public async clickModalDeleteButton(): Promise<void> {
    await this.modalDeleteButton.click();
    await browserWaitUntilVisibilityOf(this.costLibrarySnackbar, CostLibraryCardsPage.timeout);
  };

  

}