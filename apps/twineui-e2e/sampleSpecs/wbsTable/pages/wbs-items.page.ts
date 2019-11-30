import { element, by } from "protractor";
import { waitForElementNotToBeClickable } from "../../common/utils/browser-wait-helper.util";

export class WBSItemsPage {

  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbWBSTableName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("wbs-settingsButton"));
  addLevelButton = element(by.id("wbs-level-addButton"));
  addLevelButtonText = element(by.css("button[id='wbs-level-addButton'] span:nth-child(2)"));
  levelsApplied = element(by.className("hierarchy-levels-label"));
  codeColumnHeader = element(by.id("code"));
  descriptionColumnHeader = element(by.id("description"));
  levelRows = element.all(by.className("wbs-row row align-items-center pl-2 pr-2"));
  codeField = element(by.id("wbs-codeBar"));
  expandCollapseIcon = element.all(by.id("ExpandCollapseIcon"));
  addChildLevelbutton = element.all(by.id("wbs-child-level-add"));

  public async getBreadcrumbText(): Promise<string> {

    let result = await this.breadcrumb.getText();

    return result;

  };

  public async isGearIconDisplayed(): Promise<boolean> {

    let result = await this.gearIcon.isDisplayed();

    return result;

  };

  public async isAddLevelButtonDisplayed(): Promise<boolean> {

    await waitForElementNotToBeClickable(this.addLevelButton);

    let result = await this.addLevelButton.isDisplayed();

    return result;

  };

  public async getAddLevelButtonText(): Promise<string> {

    let result = await this.addLevelButtonText.getText();

    return result;

  };

  public async getCodeColumnHeaderText(): Promise<string> {

    let result = await this.codeColumnHeader.getText();

    return result;

  };

  public async getDescriptionColumnHeaderText(): Promise<string> {

    let result = await this.descriptionColumnHeader.getText();

    return result;

  };

  public async getLevelRowBackgroundColor(rowIndex: number): Promise<string> {

    let result = await this.levelRows.get(rowIndex).getCssValue("background-color");

    return result;

  };

  public async getCodeFieldBorderBottomColor(): Promise<string> {

    let result = await this.codeField.getCssValue("border-bottom-color");

    return result;

  };

  public async getWBSTableNameFromTheBreadcrumb(): Promise<string> {

    let result = await this.bcrumbWBSTableName.getText();

    return result;

  };

  public async getHierarchyLevelsApplied(): Promise<number> {

    let retrievedString = await this.levelsApplied.getText();

    let splittedString = retrievedString.split(": ");

    let result = Number.parseInt(splittedString[1]);

    return result;

  }

  public async isExpandCollapseIconDisplayed(indexNumber: number): Promise<boolean> {

    let result = await this.expandCollapseIcon.get(indexNumber).isDisplayed();

    return result;

  }

};