import { element, by, browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { CLCardsGlobals } from "../../globals/cost-library-cards-global";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";
import { async } from "q";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";

const costLibraryCreationPage = new CostLibraryCreationPage();
const itemsPage = new ItemsPage();

const jsonCLCreationData = require('../../costLibraryCreationWizard/testData/data.json');
const jsonCostLibraryCardsData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

export class CostLibraryCardsPage {
  static timeout = 50000;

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
  clDeleteConfModalDeleteButton = element(by.id("ok-costLibraryDeleteConfirmModalButton"));
  clTypeDeleteTextInput = element(by.id("logic-costLibraryDeleteConfirmModal"));
  clDeleteConfModalCancelButton = element(by.id("cancel-costLibraryDeleteConfirmModalButton"));
  costLibraryStatusIndicator = element.all(by.css("div[id='toggleTile'] div[id='status-indicator']"));
  ownerNameOnCLCards = element.all(by.id("new-cost-libraries-card-owner-info"));
  onlineCostLibraries = element.all(by.xpath("//div[@class='triangle-topright-green']/parent::div/parent::div/following-sibling::div[@id='cost-library-container-info']/child::div/child::div[@id='cost-library-card-name']"))

  public async getCLCardsCount(): Promise<number> {
    return await this.costLibraryCards.count();
  };

  public async isSampleCostLibraryDisplayed(): Promise<boolean> {
    const sampleCL = element(by.xpath("//span[text()='Sample Cost Library']"));
    return await sampleCL.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };
  costLibraryDeleteConfModal = element(by.id("dialog-costLibraryDeleteConfirmModal"));
  modalDeleteButton = element(by.id("ok-costLibraryDeleteConfirmModalButton"));

  public async clickAddCostLibraryButton() {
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
    await browser.sleep(2000);
  };

  public async clickCLMoreDeleteOption(indexNumber: number) {

    try {

      let result = await this.costLibraryMoreDelete.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.costLibraryMoreDelete.get(indexNumber).click();
      }

    } catch (error) {

    }
    await browser.sleep(2000);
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
    let result = await this.clDeleteConfModalDeleteButton.getCssValue("background-color");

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

  public async clickCLDeleteConfModalDeleteButton(): Promise<void> {
    await this.clDeleteConfModalDeleteButton.click();
    await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.delete);
    await browser.sleep(7000);
  };

  public async clickCancelButtonConfirmDeleteCLModal() {

    try {

      let result = await this.clDeleteConfModal.isDisplayed();

      if (result === true) {
        await this.clDeleteConfModalCancelButton.click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async deleteCLByPressingEnterKeyAfterTypingInDeleteText() {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.delete);
    await browser.sleep(5000);
  };


  public async getNewlyCreatedCLNameFromLibrariesLandingPage(): Promise<string> {
    return await this.costLibrarynames.last().getText();
  };

  public async isStatusOfANewlyCreatedCLOnline(): Promise<boolean> {

    let status = await this.costLibraryStatusIndicator.last().getAttribute("class");

    if (status === jsonCostLibraryCardsData.libraryStatus.online) {
      return true;
    }

    else {
      try {
        if (status === jsonCostLibraryCardsData.libraryStatus.offline) {
          return false;
        }
      } catch (error) {

      }
    }
  };

  public async getListOfCLTiles(): Promise<string[]> {
    let arr = await [];
    await this.costLibrarynames.each(async (est) => {
      let estName = await est.getText();
      await arr.push(estName.toLocaleUpperCase());
    });
    return await arr;
  };

  public async getTheOwnerNameOfNewlyCreatedCL() {
    let text = await this.ownerNameOnCLCards.last().getText();
    let ownerName = await text.split(': ');
    return await ownerName[1];
  }

  public async getMoreMenuOptions(indexNumber: number): Promise<string> {
    await this.clickCLMoreButton(indexNumber);
    let clMoreMenuListItems = element.all(by.id("cost-library-more-menuList")).get(indexNumber).all(by.css("li a"));
    return await clMoreMenuListItems.getText();
  }

  public async clickEnableDisableLibrarySharing(indexNumber: number) {
    await browser.sleep(2000);
    await this.clickCLMoreButton(indexNumber);
    let result = await this.costLibrarySharingOption.getText();
    await this.costLibrarySharingOption.get(indexNumber).click();

    if (result === jsonCostLibraryCardsData.libraryMoreMenu.offline[0]) {
      await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.online);
    }

    else {
      await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.offline);
    }

    await browser.sleep(5000);
  };

  public async deleteACostLibrary(indexNumber: number) {
    await this.clickCLMoreButton(indexNumber);
    await this.clickCLMoreDeleteOption(indexNumber);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await this.clickCLDeleteConfModalDeleteButton();
    await waitForTextToBePresentInElement(this.costLibrarySnackbar, jsonCostLibraryCardsData.snackbarText.delete);
    await browser.sleep(5000);
  };

  public async enableLibrarySharingIfTheLibraryIsNotYetShared(indexNumber: number) {
    await this.costLibraryCards.count().then(async (cardsCount) => {
      if (cardsCount > 1) {
        let status = await this.costLibraryStatusIndicator.get(indexNumber).getAttribute("class");

        if (status === jsonCostLibraryCardsData.libraryStatus.offline) {
          await this.clickEnableDisableLibrarySharing(indexNumber - 1);
        }
      }
    });
  };

  public async getListOfOnlineLibraries(): Promise<string[]> {
    CLCardsGlobals.onlineLibraries = await [];
    await this.onlineCostLibraries.each(async (onlineLibrary) => {
      await onlineLibrary.getText().then(async (text) => {
        await CLCardsGlobals.onlineLibraries.push(text);
      });
    });
    await CLCardsGlobals.onlineLibraries.sort();
    if (CLCreationGlobals.costCenterTextInputBar !== undefined) {
      for (let i = 0; i <= CLCardsGlobals.onlineLibraries.length; i++) {
        if (CLCardsGlobals.onlineLibraries[i] === CLCreationGlobals.costLibraryName) {
          await CLCardsGlobals.onlineLibraries.splice(i + 1, 0, CLCreationGlobals.costCenterTextInputBar);
        }
      }
    }
    return await CLCardsGlobals.onlineLibraries;
  };
}