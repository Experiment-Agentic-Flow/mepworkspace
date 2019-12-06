import { element, by } from "protractor";
import { pageScrollTop } from "../../common/utils/page-scroll-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const jsonCLCreationData = require('../../costLibraryCreationWizard/testData/data.json');

export class LibrariesPage {

  static timeout = 60000;

  addCostLibraryButton = element(by.id("new-library-button"));

  public async clickAddCostLibraryButton(): Promise<void> {

    await this.addCostLibraryButton.click();

    await waitForTextToBePresentInElement(costLibraryCreationPage.wizardTitle, jsonCLCreationData.titles.pageTitle);

  };
}