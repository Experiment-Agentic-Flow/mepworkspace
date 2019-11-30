import { element, by } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { WBSItemsPage } from "../../wbsTable/pages/wbs-items.page";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { protractor } from "protractor/built/ptor";
import { WBSGlobals } from "../../globals/wbs-global";

const wbsItemsPage = new WBSItemsPage();

export class WBSCreationPage {

  static timeout = 30000;

  wbsName = element(by.id("name"));
  wbsHierarchyLevelsInput = element(by.id("wbs-hierarchy-input"));
  wbsHierarchyLevelsInputBar = element(by.id("wbs-hierarchy-inputBar"));
  wbsHierarchyInputError = element(by.id("wbs-hierarchy-inputError"));
  plusSpinner = element(by.className("ticons ticons-add plus-minus-icon"));
  createButton = element(by.id("createButton"));

  public async clickCreateButton() {

    await this.createButton.click();

    await browserWaitUntilVisibilityOf(wbsItemsPage.breadcrumb, WBSCreationPage.timeout);

  };

  public async enterNewWBSName(newName: string = generateUniqueName()) {

    await this.wbsName.clear();

    await this.wbsName.sendKeys(newName);

  };

  public async getWBSName(): Promise<string> {

    WBSGlobals.wbsName = await this.wbsName.getAttribute("ng-reflect-model");

    return WBSGlobals.wbsName;
  
  };

  public async editWBSName() {
    
    await this.enterNewWBSName();

    await this.getWBSName();

  };

  public async enterWBSLevelCount(value: number) {

    await this.wbsHierarchyLevelsInput.clear();

    await this.wbsHierarchyLevelsInput.sendKeys(value, protractor.Key.TAB);

  };

  public async getWBSLevelsCount(): Promise<number> {

    let result = await this.wbsHierarchyLevelsInput.getAttribute("ng-reflect-model");

    WBSGlobals.appliedWBSLevels = await Number.parseInt(result);

    return WBSGlobals.appliedWBSLevels;
  
  };

  public async editWBSLevels(value: number) {

    await this.enterWBSLevelCount(value);

    await this.getWBSLevelsCount();

  };

}