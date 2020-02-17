import { element, by, protractor, promise, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";

export class EstimateCreationPage {

  wizardTitle = element(by.id("wizard-title"));
  escButton = element(by.id("close-button"));
  createButton = element(by.id("okButton"));
  name = element(by.id("estimate-name"));

  static timeout = 60000;

  public async getWizardTitle(): Promise<string> {
    return await this.wizardTitle.getText();
  };

  public async clickEscButton() {
    await browserWaitUntilVisibilityOf(this.escButton, EstimateCreationPage.timeout);
    await this.escButton.click();
  };

  public async clickCreateButton() {
    await browserWaitUntilVisibilityOf(this.escButton, EstimateCreationPage.timeout);
    await this.createButton.click();
  };

  public async clearEstimateName() {
    await this.name.click();

    for (let i = 256; i > 0; i--) {
      await this.name.sendKeys(protractor.Key.BACK_SPACE);
    };
  };

  public async getEstimateName(): Promise<string> {
    return EstimateCreationGlobals.estimateName = await this.name.getAttribute('title');
  };

  public async enterEstimatename(name: string = generateUniqueName()) {
    await this.clearEstimateName();
    await this.name.sendKeys(name);
    await this.getEstimateName();
  };

};