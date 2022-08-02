import { element, by, browser, protractor } from 'protractor';
import {
  browserWaitUntilElementIsClickable,
  browserWaitUntilInvisibilityOf,
  browserWaitUntilVisibilityOf
} from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { CommonGlobals } from '../../globals/common-global';
import { ProjectInventoryGlobals } from '../../globals/project-inventory-global';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';
import { ProjectGlobals } from '../../globals/project-landing-page-globals';
import { ProjectCreationPage } from '../../projectCreation/pages/project-creation.page';
import { FolderNavigationUtil } from '../utils/folder-navigation-helper.util';
import { async } from 'q';

const projectCreationPage = new ProjectCreationPage();

const jsonCommon = require('../../common/testData/data.json');

export class ProjectInventoryPage {
  static timeout = 60000;

  projectInventoryTitle = element(by.id('title-header-text'));
  addButton = element(by.id('folder-tableButton'));
  addButtonOptions = element.all(by.css('a[id*="bsdropdown-noroute-item-"]'));
  folderOption = element(by.id('bsdropdown-noroute-item-Folder'));
  addFolderDialogTitle = element(by.id('title-createFolderModal'));
  descriptionInputText = element.all(by.css("input[id*='item-desc-']"));
  descriptionBar = element.all(by.css("div[id*='item-desc-']"));
  breadcrumbs = element.all(by.xpath("//*[contains(@id,'bcrumb')]"));
  projectsBreadcrumb = element(by.id('bcrumb0'));
  projectNameBreadcrumb = element(by.id('bcrumb1'));
  projectFolderBreadcrumb = element(by.id('bcrumb2'));
  folderNames = element.all(by.id('folder-name'));
  folderNameBarAddFolderDialog = element(by.id('name-text-createFolderModal'));
  folderNameTextInputAddFolderDialog = element(by.css("input[id='logic-createFolderModal']"));
  folderNameFieldErrorAddFolderDialog = element(by.id('createFolderModalError'));
  createButtonAddFolderDialog = element(by.id('ok-createFolderModalButton'));
  cancelButtonAddFolderDialog = element(by.id('cancel-createFolderModalButton'));
  gearIcon = element(by.id('wbs-settingsButton'));
  sidePanel = element.all(by.id('panel'));
  architectInputErrorSidePanel = element(by.id('architectError'));
  gearPanelProjectNameInput = element(by.id('projectName'));
  gearPanelProjectNameBar = element(by.id('projectNameBar'));
  gearPanelProjectNameFieldError = element(by.id('projectNameError'));
  estimatesNames = element.all(by.id('estimate-name'));
  createEstimate = element(by.id('add-estimateButton'));
  pencilIcon = element(by.className('ticons ticons-edit project-settings-edit'));

  public async clickAddButton() {
    await browserWaitUntilElementIsClickable(this.addButton, ProjectInventoryPage.timeout);
    await this.addButton.click();
  }

  public async getOptionsAvailableUnderAddButton(): Promise<string[]> {
    const arr: string[] = await [];
    await this.addButtonOptions.each(async item => {
      await browser.driver
        .actions()
        .mouseMove(item)
        .perform();
      const text = await item.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async selectAnOptionFromAddDropBox(optionToBeSelected: string) {
    await this.addButtonOptions
      .filter(async option => {
        browser
          .actions()
          .mouseMove(option)
          .perform();
        const optionName = await option.getText();
        return optionName === optionToBeSelected;
      })
      .click();
  }

  public async clickFolderDescriptionField(indexNumber: number) {
    await this.descriptionInputText.get(indexNumber).click();
  }

  public async clearTheFolderDescriptionField(indexNumber: number) {
    await this.clickFolderDescriptionField(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
        protractor.Key.BACK_SPACE
      );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.END),
        protractor.Key.BACK_SPACE
      );
  }

  public async enterFolderDescription(indexNumber: number, folderDescription: string = generateUniqueName(4)) {
    await this.descriptionInputText.get(indexNumber).sendKeys(folderDescription);
  }

  public async editFolderDescription(indexNumber: number, folderDescription: string = generateUniqueName(4)) {
    await this.clearTheFolderDescriptionField(indexNumber);
    await this.enterFolderDescription(indexNumber, folderDescription);
    await this.getFolderDescriptionText(indexNumber);
  }

  public async getFolderDescriptionText(indexNumber: number): Promise<string> {
    return (ProjectInventoryGlobals.folderDescription = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.descriptionInputText.get(indexNumber).getWebElement()
    ));
  }

  public async isFolderDescriptionFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.descriptionBar.get(indexNumber).getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return await true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return await true;
    } else {
      return await false;
    }
  }

  public async isFolderDescriptionFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.descriptionBar.get(indexNumber).getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return await true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return await true;
    } else {
      return await false;
    }
  }

  public async hasKeystrokeStoppedUponReachingMaxLengthPlusOneCharInFolderDescription(): Promise<boolean> {
    if (ProjectInventoryGlobals.folderDescription.length === 150) {
      return await true;
    } else {
      return await false;
    }
  }

  public async getProjectNameInBreadCrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.projectNameBreadcrumb, ProjectInventoryPage.timeout);
    return await this.projectNameBreadcrumb.getText();
  }

  public async getListOfFoldersInAPage(): Promise<string[]> {
    ProjectInventoryGlobals.actualListOfFolders = await [];
    await this.folderNames.each(async item => {
      await browser.driver
        .actions()
        .mouseMove(item)
        .perform();
      const text = await item.getAttribute('title');
      await ProjectInventoryGlobals.actualListOfFolders.push(text);
    });
    return await ProjectInventoryGlobals.actualListOfFolders;
  }

  public async isDescriptionBlankForAllTheAvailableFoldersInAPage(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.descriptionInputText.each(async description => {
      const result = await browser.driver.executeScript('return arguments[0].value;', description.getWebElement());
      await results.push(result === '');
    });
    return await results.every(result => result === true);
  }

  public async getAddFolderDialogTitle(): Promise<string> {
    return await this.addFolderDialogTitle.getText();
  }

  public async clickCancelButtonAddFolderDialog() {
    await this.cancelButtonAddFolderDialog.click();
  }

  public async getNumberOfFoldersInAPage() {
    return await this.folderNames.count();
  }

  public async clickCreateButtonAddFolderDialog() {
    await this.createButtonAddFolderDialog.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, FolderNavigationUtil.timeout);
  }

  public async isFolderNameFieldBorderBottomBlueAddFolderDialog(): Promise<boolean> {
    const result = await this.folderNameBarAddFolderDialog.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return await true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return await true;
    } else {
      return await false;
    }
  }

  public async isFolderNameFieldBorderBottomRedAddFolderDialog(): Promise<boolean> {
    const result = await this.folderNameBarAddFolderDialog.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return await true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return await true;
    } else {
      return await false;
    }
  }

  public async isCreateButtonEnabledAddFolderDialog(): Promise<boolean> {
    return await this.createButtonAddFolderDialog.isEnabled();
  }

  public async isCancelButtonEnabledAddFolderDialog(): Promise<boolean> {
    return await this.cancelButtonAddFolderDialog.isEnabled();
  }

  public async getFolderNameErrorStringAddFolderDialog(): Promise<string> {
    return await this.folderNameFieldErrorAddFolderDialog.getText();
  }

  // public async getFolderNameInputTextAddFolderDialog(): Promise<string> {
  //   ProjectInventoryGlobals.folderName = await this.folderNameTextInputAddFolderDialog.getAttribute('title');
  //   return await ProjectInventoryGlobals.folderName;
  // }

  public async getFolderNameInputTextAddFolderDialog(): Promise<string> {
    return ProjectInventoryGlobals.folderName = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.folderNameTextInputAddFolderDialog.getWebElement()
    );
  }

  public async clickFolderNameTextInputFieldAddFolderDialog() {
    await this.folderNameTextInputAddFolderDialog.click();
  }

  public async clearFolderNameInputTextAddFolderDialog() {
    await this.clickFolderNameTextInputFieldAddFolderDialog();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
        protractor.Key.BACK_SPACE
      );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.END),
        protractor.Key.BACK_SPACE
      );
  }

  public async enterFolderNameAddFolderDialog(folderName: string = generateUniqueName(4)) {
    await this.folderNameTextInputAddFolderDialog.sendKeys(folderName);
  }

  public async editFolderNameAddFolderDialog(folderName: string = generateUniqueName(4)) {
    await this.clearFolderNameInputTextAddFolderDialog();
    await this.enterFolderNameAddFolderDialog(folderName);
    await this.getFolderNameInputTextAddFolderDialog();
  }

  public async isFolderNameAcceptsInvalidCharactersAddFolderDialog(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      let createButtonState = true;
      await this.editFolderNameAddFolderDialog(char);
      borderBottomColor = await this.folderNameBarAddFolderDialog.getCssValue('border-bottom-color');
      createButtonState = await this.isCreateButtonEnabledAddFolderDialog();
      await results.push(
        (borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom) &&
          createButtonState === false
      );
    }
    return await results.every(result => result === true);
  }

  public async getLastModifiedByValueOfAFolderByItsName(folderName: string): Promise<string> {
    const lastModifiedBy = await element(
      by.xpath("//div[@id='folder-name'][@title='" + folderName + "']//following-sibling::div[@id='last-modified-by']")
    );
    return await lastModifiedBy.getText();
  }

  public async getFolderNameInBreadCrumb(): Promise<string> {
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectInventoryPage.timeout);
    return await this.projectFolderBreadcrumb.getText();
  }

  public async clickProjectNameBreadCrumb() {
    await this.projectNameBreadcrumb.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectInventoryPage.timeout);
  }

  public async getListOfEstimateInAPage(): Promise<string[]> {
    ProjectInventoryGlobals.actualListOfEstimates = await [];
    await this.estimatesNames.each(async item => {
      await browser.driver
        .actions()
        .mouseMove(item)
        .perform();
      const text = await item.getAttribute('title');
      await ProjectInventoryGlobals.actualListOfEstimates.push(text);
    });
    return await ProjectInventoryGlobals.actualListOfEstimates;
  }

  public async getFolderPathFromBreadcrumb(): Promise<string[]> {
    const arr: string[] = await [];
    await this.breadcrumbs.each(async (breadcrumb) => {
      const text = await breadcrumb.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async clickGearIcon() {
    await browserWaitUntilElementIsClickable(this.gearIcon, ProjectInventoryPage.timeout);
    await this.gearIcon.click();
    await browserWaitUntilElementIsClickable(this.sidePanel.first(), ProjectInventoryPage.timeout);
  };

  public async clickPencilIcon() {
    await browserWaitUntilElementIsClickable(this.pencilIcon, ProjectInventoryPage.timeout);
    await this.pencilIcon.click();
  };

  public async getArchitectErrorString(): Promise<string> {
    return await this.architectInputErrorSidePanel.getText();
  }

  public async getProjectNameGearPanel(): Promise<string> {
    return (ProjectCreationGlobals.projectName = await this.gearPanelProjectNameInput.getAttribute('title'));
  }

  public async clickProjectNameFieldGearPanel() {
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectInventoryPage.timeout);
    await this.gearPanelProjectNameInput.click();
  }

  public async clearProjectNameGearPanel() {
    await this.clickProjectNameFieldGearPanel();
    await this.getProjectNameGearPanel();

    for (let i = ProjectCreationGlobals.projectName.length; i > 0; i--) {
      await this.gearPanelProjectNameInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.gearPanelProjectNameInput.sendKeys(protractor.Key.DELETE);
    }
  }

  public async isProjectNameFieldBorderBottomBlueGearPanel(): Promise<boolean> {
    const result = await this.gearPanelProjectNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectNameFieldBorderBottomRedGearPanel(): Promise<boolean> {
    const result = await this.gearPanelProjectNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getProjectNameErrorStringGearPanel(): Promise<string> {
    return await this.gearPanelProjectNameFieldError.getText();
  }

  public async enterProjectNameGearPanel(name: string) {
    await this.clearProjectNameGearPanel();
    await this.gearPanelProjectNameInput.sendKeys(name);
    await this.getProjectNameGearPanel();
  }

  public async editProjectNameGearPanel(name: string = generateUniqueName(4)) {
    await this.clearProjectNameGearPanel();
    await this.enterProjectNameGearPanel(name);
    await this.getProjectNameGearPanel();
  }

  public async isProjectNameAcceptsInvalidCharactersGearPanel(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      await projectCreationPage.enterProjectName(char);
      borderBottomColor = await projectCreationPage.projectNameBar.getCssValue('border-bottom-color');
      await results.push(
        borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom
      );
    }
    return await results.every(result => result === true);
  }

  public async isArchitectNameAcceptsInvalidCharacters(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      await projectCreationPage.editArchitectName(char);
      borderBottomColor = await projectCreationPage.architectInputBar.getCssValue('border-bottom-color');
      await results.push(
        (borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom)
      );
    }
    return await results.every(result => result === true);
  }

  public async isProjectSizeAcceptsInvalidCharacters(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      await projectCreationPage.editProjectSize(char);
      borderBottomColor = await projectCreationPage.projectSizeBar.getCssValue('border-bottom-color');
      await results.push(
        (borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom)
      );
    }
    return await results.every(result => result === true);
  }
  
}