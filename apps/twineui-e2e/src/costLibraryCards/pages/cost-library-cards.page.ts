import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { LibrariesLandingPageGlobals } from "../../globals/libraries-landing-page-globals";

const costLibraryCreationPage = new CostLibraryCreationPage();

const jsonCLCreationData = require('../../costLibraryCreationWizard/testData/data.json');
const jsonCostLibraryCardsData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

export class CostLibraryCardsPage {
  static timeout = 30000;

  addCostLibraryButton = element(by.id("new-library-button"));
  costLibraryCards = element.all(by.id("cost-library-tile-view-card"));
  costLibraryCardNames = element.all(by.id("cost-library-card-name"));
  costLibraryMoreButton = element.all(by.id("cost-library-more-menuButton"));
  costLibrarySnackbar = element(by.css("tr td[class='snacktext']"));
  costLibraryMoreMenu = element.all(by.id("cost-library-more-menuList"));
  costLibraryMoreDelete = element.all(by.css("ul[id='cost-library-more-menuList'] li a[id='bsdropdown-noroute-item-Delete']"));
  costLibrarySharingOption = element.all(by.css("a[id*='Library Sharing']"));
  costLibraryDeleteConfModal = element(by.id("dialog-costLibraryDeleteConfirmModal"));
  costLibraryStatusIndicator = element.all(by.css("div[id='toggleTile'] div"));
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

  public async clickCLMoreButton(indexNumber: number): Promise<void> {
    await this.costLibraryMoreButton.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.costLibraryMoreMenu.get(indexNumber), CostLibraryCardsPage.timeout);
  };

  public async clickCLMoreDeleteOption(indexNumber: number): Promise<void> {
    await this.costLibraryMoreDelete.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.costLibraryDeleteConfModal, CostLibraryCardsPage.timeout);
  };

  public async clickModalDeleteButton(): Promise<void> {
    await this.modalDeleteButton.click();
    await browserWaitUntilVisibilityOf(this.costLibrarySnackbar, CostLibraryCardsPage.timeout);
  };

  public async clickEnableDisableLibrarySharing(indexNumber: number): Promise<void> {
    await this.costLibraryMoreButton.get(indexNumber).click();
    let result = await this.costLibrarySharingOption.getText();
    await this.costLibrarySharingOption.get(indexNumber).click();

    if (result === jsonCostLibraryCardsData.libraryMoreMenu.offline[0]) {
      await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.online);
    }

    else {
      await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.offline);
    }

    await browser.sleep(4000);
  };

  public async deleteACostLibrary(indexNumber: number): Promise<void> {
    await this.clickCLMoreButton(indexNumber);
    await this.clickCLMoreDeleteOption(indexNumber);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await this.clickModalDeleteButton();
    await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.delete);
    await browser.sleep(5000);
  };

  public async enableLibrarySharingIfTheLibraryIsNotYetShared(indexNumber: number): Promise<void> {
    await this.costLibraryCards.count().then(async (cardsCount) => {
      if (cardsCount > 1) {
        let status = await this.costLibraryStatusIndicator.get(indexNumber).getAttribute("class");

        if (status === jsonCostLibraryCardsData.libraryStatus.offline) {
          await this.clickEnableDisableLibrarySharing(indexNumber - 1);
        }
      }
    });
  };

}