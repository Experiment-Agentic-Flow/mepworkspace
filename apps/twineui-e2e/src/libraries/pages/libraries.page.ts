import { element, by } from "protractor";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { LibrariesLandingPageGlobals } from "../../globals/libraries-landing-page-globals";

const costLibraryCreationPage = new CostLibraryCreationPage();
const jsonCLCreationData = require('../../costLibraryCreationWizard/testData/data.json');

export class LibrariesPage {
  static timeout = 60000;

  addCostLibraryButton = element(by.id("new-library-button"));
  costLibrariesMoreMenuButton = element.all(by.id("cost-library-more-menuButton"));
  costLibraryCardNames = element.all(by.id("cost-library-card-name"));

  public async clickAddCostLibraryButton(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.addCostLibraryButton, LibrariesPage.timeout);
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


}