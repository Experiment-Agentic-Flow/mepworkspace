import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { CLCardsGlobals } from "../../globals/cost-library-cards-global";
import { ProfileIconPage } from "../../profile-icon/pages/profile-icon.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const profilePage = new ProfileIconPage();
const itemsPage = new ItemsPage();

const jsonCLCreationData = require('../../costLibraryCreationWizard/testData/data.json');
const jsonCostLibraryCardsData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

export class CostLibraryCardsPage {
  static timeout = 30000;

  costLibrarynames = element.all(by.css("div[class='cost-library-name useEllipses'] span"));
  addCostLibraryButton = element(by.id("new-library-button"));
  costLibraryCards = element.all(by.id("cost-library-tile-view-card"));
  newlyCreatedCostLibrary = element.all(by.id("cost-library-card-default-image")).last();
  costLibraryCardNames = element.all(by.id("cost-library-card-name"));
  costLibraryMoreButton = element.all(by.id("cost-library-more-menuButton"));
  costLibrarySnackbar = element(by.css("tr td[class='snacktext']"));
  costLibraryMoreMenu = element.all(by.css("ul[id='cost-library-more-menuList'] li"));
  costLibraryMoreDelete = element.all(by.css("ul[id='cost-library-more-menuList'] li a[id='bsdropdown-noroute-item-Delete']"));
  costLibrarySharingOption = element.all(by.css("a[id*='Library Sharing']"));
  clDeleteConfModal = element(by.id("dialog-costLibraryDeleteConfirmModal"));
  cantDeleteCLModalTitle = element(by.id("title-costLibraryDeleteConfirmModal"));
  CLDeleteConfModalDescription = element(by.id("paragraphs-costLibraryDeleteConfirmModal"));
  clTypeDeleteLabel = element(by.id("label-costLibraryDeleteConfirmModal"));
  clTypeDeleteTextInputBar = element(by.id("name-text-costLibraryDeleteConfirmModal"));
  clDeleteConfModalOkButton = element(by.id("ok-costLibraryDeleteConfirmModalButton"));
  clTypeDeleteTextInput = element(by.id("logic-costLibraryDeleteConfirmModal"));
  clDeleteConfModalCancelButton = element(by.id("cancel-costLibraryDeleteConfirmModalButton"));

  costLibraryStatusIndicator = element.all(by.css("div[id='toggleTile'] div"));
  enableCostLibraryIcon = element.all(by.id("online-icon"));
  disableCostLibraryIcon = element.all(by.id("offline-icon"));
  defaultCLOwnerName = element.all(by.id("new-cost-libraries-card-owner-info"));

  costLibraryDeleteConfModal = element(by.id("dialog-costLibraryDeleteConfirmModal"));
  modalDeleteButton = element(by.id("ok-costLibraryDeleteConfirmModalButton"));


  //Method to retrieve count
  async retrieveCount(): Promise<number> {
    await this.costLibraryCards.count().then((count) => {
      CLCardsGlobals.retrievedCount = count;
    })
    return CLCardsGlobals.retrievedCount;
  }

  public async clickAddCostLibraryButton(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.addCostLibraryButton, CostLibraryCardsPage.timeout);
    await this.addCostLibraryButton.click();
    await waitForTextToBePresentInElement(costLibraryCreationPage.wizardTitle, jsonCLCreationData.titles.pageTitle);
    await browser.sleep(2000);
  };

  public async isAddCostLibraryButtonDisplayed(): Promise<boolean> {
    return await this.addCostLibraryButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getAnyExistingCLName(): Promise<string> {
    return CLCardsGlobals.existingCLName = await this.costLibraryCardNames.last().getText();
  };

  public async clickCLMoreButton(indexNumber: number) {

    try {

      let result = await this.costLibraryMoreButton.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.costLibraryMoreButton.get(indexNumber).click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async clickCLMoreDeleteOption(indexNumber: number) {

    try {

      let result = await this.costLibraryMoreDelete.get(indexNumber).isDisplayed();

      if (result === true) {
        await await this.costLibraryMoreDelete.get(indexNumber).click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async clickNewlyCreatedClTile(): Promise<void> {
    await this.newlyCreatedCostLibrary.last().click();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 30000);
  };

  public async clickModalDeleteButton(): Promise<void> {
    await this.modalDeleteButton.click();
    await browserWaitUntilVisibilityOf(this.costLibrarySnackbar, CostLibraryCardsPage.timeout);
    await browser.sleep(5000);
  };

  public async isCLDeleteConfModalDisplayed(): Promise<boolean> {
    return await this.clDeleteConfModal.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getConfirmDeleteCLModalTitle(): Promise<string> {
    return await this.cantDeleteCLModalTitle.getText();
  };

  public async getConfirmDeleteCLDialogDescription(): Promise<string> {
    return await this.CLDeleteConfModalDescription.getText();
  };

  public async getTypeDeleteTextInputLabel(): Promise<string> {
    return await this.clTypeDeleteLabel.getText();
  };

  public async isTypeDeleteTextInputBorderBottomBlue(): Promise<boolean> {
    let result = await this.clTypeDeleteTextInputBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isOkButtonOnTheConfirmDeleteCLModalEnabled(): Promise<boolean> {
    let result = await this.clDeleteConfModalOkButton.getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.deleteConfirmModalOkButtonEnabled) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.deleteConfirmModalOkButtonEnabled) {
      return true;
    }

    else {
      return false;
    };
  };

  public async getTypeDeleteTextInputFieldValue(): Promise<string> {
    return await this.clTypeDeleteTextInput.getAttribute("title");
  };

  public async clickCLDeleteConfModalOkButton(): Promise<void> {
    await this.clDeleteConfModalOkButton.click();
  };

  public async clickCancelButtonConfirmDeleteCLModal(): Promise<void> {

    try {

      let result = await this.clDeleteConfModal.isDisplayed();

      if (result === true) {
        await this.clDeleteConfModalCancelButton.click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };


  public async createdCLDisplayedUnderCostLibrarySection(): Promise<string> {
    await browser.sleep(2000);
    return await this.costLibrarynames.last().getText();
  };

  public async isNewCostLibraryIsInOffline(): Promise<boolean> {
    return await this.disableCostLibraryIcon.last().isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getListOfCLTile(): Promise<any> {
    CLCardsGlobals.listOfCLTiles = await new Array();
    await this.costLibrarynames.each(async (wbs) => {
      await wbs.getText().then(async (text) => {
        await CLCardsGlobals.listOfCLTiles.push(text.toLocaleUpperCase());
      });
    });
    await CLCardsGlobals.listOfCLTiles.sort();
    return await CLCardsGlobals.listOfCLTiles;
  };

  public async ownerNameVerification(): Promise<void> {
    await profilePage.getUserName();
    return (await this.defaultCLOwnerName.last()).getText();
  }

  public async getMoreOptionsText(): Promise<string> {
    await this.clickCLMoreButton(0);
    return (await this.costLibraryMoreMenu.getText());
  }

  public async clickCLCard(): Promise<void> {
    await this.costLibraryCards.get(1).click();
    await browser.sleep(4000);
  }

  public async SnackBarDisaplay(): Promise<boolean> {
    return await this.costLibrarySnackbar.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clickEnableDisableLibrarySharing(indexNumber: number): Promise<void> {
    await browser.sleep(1000);
    await this.costLibraryMoreButton.get(indexNumber).click();
    let result = await this.costLibrarySharingOption.getText();
    await this.costLibrarySharingOption.get(indexNumber).click();

    if (result === jsonCostLibraryCardsData.libraryMoreMenu.offline[0]) {
      await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.online);
    }

    else {
      await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.offline);
    }

    await browser.sleep(1000);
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

  public async GetCostLibraryAttribute(): Promise<string> {
    return (await this.costLibraryStatusIndicator.get(1).getAttribute("class"));
  }
}