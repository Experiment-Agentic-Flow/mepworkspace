import { element, by, browser, protractor } from 'protractor';
import { ProjectCreationGlobals } from '../../globals/project-creation-global';
import {
  browserWaitUntilElementIsClickable,
  browserWaitUntilInvisibilityOf
} from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { CommonGlobals } from '../../globals/common-global';

const jsonCommon = require('../../common/testData/data.json');
const jsonProjects = require('../../projectCreation/testData/data.json');

export class ProjectCreationPage {
  static timeout = 90000;

  projectCreationWizardTitle = element(by.id('wizard-title'));
  escButton = element(by.id('close-button'));
  escButtonText = element(by.id('esc-text'));
  projectNameTextInput = element(by.id('project-name'));
  projectNameBar = element(by.id('projectNameBar'));
  projectNameFieldError = element(by.id('project-nameError'));
  imageText = element(by.className('filename'));
  imageBrowseRemoveOption = element(by.css("div[id='fileDiv'] a"));
  browseImageUpload = element(by.id('file'));
  dragAndDropHintText = element(by.className('drag-drop center-item'));
  projectCodeFieldError = element(by.id('codeError'));
  projectCodeTextInput = element(by.id('code'));
  projectCodeBar = element(by.id('codeBar'));
  projectTypeTextInput = element(by.css("div[id='typeSel'] span"));
  projectTypeTextInputBar = element(by.id('typeButton'));
  projectTypeDropdownList = element(by.id('typeList'));
  projectTypeDropdownListItems = element.all(by.css('ul[id="typeList"] li a'));
  nextButton = element(by.id('nextButton'));
  architectInputBar = element(by.id('architectInputBar'));
  architectTextInput = element(by.css("input[id='architectInput']"));
  architectDropDown = element(by.id('architectDropDown'));
  architectSuggestion = element.all(by.css("li[id*='architectSuggestion']"));
  architectInputError = element(by.id('architectInputError'));
  architectArrowDropDown = element.all(by.css("i[class='ticons ticons-arrow_drop_down']"));
  clientNameInputBar = element(by.id('clientNameInputBar'));
  clientNameTextInput = element(by.id('clientNameInput'));
  clientNameDropDown = element(by.id('clientNameDropDown'));
  clientNameSuggestion = element.all(by.css("li[id*='clientNameSuggestion']"));
  clientNameInputError = element(by.id('clientNameError'));
  clientNameArrowDropDown = element.all(by.css("i[class='ticons ticons-arrow_drop_down']"));
  locationBar = element(by.id('locationBar'));
  locationInput = element(by.css("input[id='location']"));
  locationInputError = element(by.id('locationError'));
  clientAddressInputBar = element(by.id('clientAddressInputBar'));
  clientAddressInput = element(by.css("input[id='clientAddressInput']"));
  clientAddressError = element(by.id('clientAddressError'));
  projectDurationTextInput = element(by.css('input[id="duration"]'));
  projectDurationBar = element(by.id('durationBar'));
  projectDurationFieldError = element(by.id('durationError'));
  plusSpinner = element(by.className('ticons ticons-add plus-minus-icon'));
  minusSpinner = element(by.className('ticons ticons-subtract plus-minus-icon'));
  projectSizeTextInput = element(by.css('input[id="project-size"]'));
  projectSizeBar = element(by.id('project-sizeBar'));
  projectSizeFieldError = element(by.id('project-sizeError'));

  public async clickEscButton() {
    await browserWaitUntilElementIsClickable(this.escButton, ProjectCreationPage.timeout);
    await this.escButton.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectCreationPage.timeout);
  }

  public async clickBrowseRemoveOption() {
    await this.imageBrowseRemoveOption.click();
  }

  public async getProjectName(): Promise<string> {
    return (ProjectCreationGlobals.projectName = await this.projectNameTextInput.getAttribute('title'));
  }

  public async getProjectCode(): Promise<string> {
    return ProjectCreationGlobals.projectCode = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.projectCodeTextInput.getWebElement()
    );
  }

  public async getProjectType(): Promise<string> {
    return (ProjectCreationGlobals.projectType = await this.projectTypeTextInput.getAttribute('title'));
  }

  public async getProjectCreationWizardTitle(): Promise<string> {
    return await this.projectCreationWizardTitle.getText();
  }

  public async getNameErrorString(): Promise<string> {
    return await this.projectNameFieldError.getText();
  }

  public async getCodeErrorString(): Promise<string> {
    return await this.projectCodeFieldError.getText();
  }

  public async getProjectTypeDropdownListItems(): Promise<string[]> {
    const arr = await [];
    await this.projectTypeDropdownListItems.each(async item => {
      const text = await item.getAttribute('title');
      await arr.push(text);
    });
    return await arr;
  }

  public async clickNextButton() {
    await this.nextButton.click();
    await browserWaitUntilElementIsClickable(this.locationInput, ProjectCreationPage.timeout);
  }

  public async clickCreateButton() {
    await this.nextButton.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectCreationPage.timeout);
  }

  public async clickProjectTypeCombobox() {
    await this.projectTypeTextInput.click();
  }

  public async isProjectNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.projectNameBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectNameFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.projectNameBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.projectNameBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectCodeFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.projectCodeBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectCodeFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.projectCodeBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectCodeFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.projectCodeBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectTypeFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.projectTypeTextInputBar.getCssValue('border-bottom');
    if (result === jsonProjects.colorCodeRgb.projectTypeBorderBottom) {
      return true;
    } else if (result === jsonProjects.colorCodeRgba.projectTypeBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isNextButtonEnabled(): Promise<boolean> {
    return await this.nextButton.isEnabled();
  }

  public async clearProjectName() {
    await this.projectNameTextInput.click();
    await this.getProjectName();

    for (let i = ProjectCreationGlobals.projectName.length; i > 0; i--) {
      await this.projectNameTextInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.projectNameTextInput.sendKeys(protractor.Key.DELETE);
    }
  }

  public async clearProjectCode() {
    await this.projectCodeTextInput.click();
    await this.getProjectCode();

    for (let i = ProjectCreationGlobals.projectCode.length; i > 0; i--) {
      await this.projectCodeTextInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.projectCodeTextInput.sendKeys(protractor.Key.DELETE);
    }
  }

  public async enterProjectName(name: string = generateUniqueName(4)) {
    await this.projectNameTextInput.sendKeys(name);
  }

  public async editProjectName(name: string = generateUniqueName(4)) {
    await this.clearProjectName();
    await this.enterProjectName(name);
    await this.getProjectName();
  }

  public async enterProjectCode(name: string = generateUniqueName(4)) {
    await this.projectCodeTextInput.sendKeys(name);
  }

  public async editProjectCode(name: string = generateUniqueName(4)) {
    await this.clearProjectCode();
    await this.enterProjectCode(name);
    await this.getProjectCode();
  }

  public async isProjectNameAcceptsInvalidCharacters(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      let nextButtonState = true;
      await this.editProjectName(char);
      borderBottomColor = await this.projectNameBar.getCssValue('border-bottom-color');
      nextButtonState = await this.isNextButtonEnabled();
      await results.push(
        (borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom) &&
          nextButtonState === false
      );
    }
    return await results.every(result => result === true);
  }

  public async isProjectCodeAcceptsInvalidCharacters(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      let nextButtonState = true;
      await this.editProjectCode(char);
      borderBottomColor = await this.projectCodeBar.getCssValue('border-bottom-color');
      nextButtonState = await this.isNextButtonEnabled();
      await results.push(
        (borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom) &&
          nextButtonState === false
      );
    }
    return await results.every(result => result === true);
  }

  public async isProjectSizeAcceptsInvalidCharacters(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      let createButtonState = true;
      await this.editProjectSize(char);
      borderBottomColor = await this.projectSizeBar.getCssValue('border-bottom-color');
      createButtonState = await this.isCreateButtonEnabled();
      await results.push(
        (borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom) &&
          createButtonState === false
      );
    }
    return await results.every(result => result === true);
  }

  public async clickProjectDuration() {
    await this.projectDurationTextInput.click();
  }

  public async clearProjectDuration() {
    await this.clickProjectDuration();
    for (let i = 3; i > 0; i--) {
      await this.projectDurationTextInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.projectDurationTextInput.sendKeys(protractor.Key.DELETE);
    }
  }

  public async enterProjectDuration(duration: number) {
    await this.projectDurationTextInput.sendKeys(duration);
  }

  public async getProjectDuration(): Promise<number> {
    const result = await this.projectDurationTextInput.getAttribute('title');
    return (ProjectCreationGlobals.projectDuration = await Number.parseInt(result, 10));
  }

  public async editProjectDuration(duration: number) {
    await this.clearProjectDuration();
    await this.enterProjectDuration(duration);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectCreationPage.timeout);
    await this.getProjectDuration();
  }

  public async clickArchitectArrowDropDown(indexNumber: number) {
    await this.architectArrowDropDown.get(indexNumber).click();
  }

  public async isArchitectDropDownBoxDisplayed(): Promise<boolean> {
    return await this.architectDropDown.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getDurationErrorString(): Promise<string> {
    return await this.projectDurationFieldError.getText();
  }

  public async clickPlusSpinner() {
    await browserWaitUntilElementIsClickable(this.plusSpinner, ProjectCreationPage.timeout);
    await this.plusSpinner.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectCreationPage.timeout);
  }

  public async clickMinusSpinner() {
    await browserWaitUntilElementIsClickable(this.minusSpinner, ProjectCreationPage.timeout);
    await this.minusSpinner.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, ProjectCreationPage.timeout);
  }

  public async isProjectDurationFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.projectDurationBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectDurationFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.projectDurationBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectSizeFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.projectSizeBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectSizeFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.projectSizeBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async editProjectSize(size: string = generateUniqueName(3, "numeric")) {
    await this.clearProjectSize();
    await this.enterProjectSize(size);
    await this.getProjectSize();
  }

  public async clearProjectSize() {
    await this.clickProjectSize();
    await this.getProjectSize();

    for (let i = ProjectCreationGlobals.projectSize.length; i > 0; i--) {
      await this.projectSizeTextInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.projectSizeTextInput.sendKeys(protractor.Key.DELETE);
    }
  }

  public async getProjectSize(): Promise<string> {
    return ProjectCreationGlobals.projectSize = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.projectSizeTextInput.getWebElement()
    );
  }

  public async clickProjectSize() {
    await this.projectSizeTextInput.click();
  }

  public async enterProjectSize(size: string) {
    await this.projectSizeTextInput.sendKeys(size);
  }

  public async getSizeErrorString(): Promise<string> {
    return await this.projectSizeFieldError.getText();
  }

  public async selectAnArchitectFromArchitectList(archName: string) {
    const result = await this.architectDropDown.isDisplayed();
    if (result === false) {
      await this.clickArchitectArrowDropDown(0);
    }
    await this.architectSuggestion
      .filter(async arch => {
       await browser.driver
          .actions()
          .mouseMove(await arch)
          .perform();
        const archText = await arch.getText();
        return archName === archText;
      })
      .click();
    return ProjectCreationGlobals.selectedArchitectName = await archName;
  }

  public async enterProjectNameAndClickNextButton() {
    await this.enterProjectName();
    await this.clickNextButton();
  }

  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.nextButton.isEnabled();
  }

  public async isArchitectNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.architectInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isArchitectNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.architectInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterArchitectName(name: string = generateUniqueName(4)) {
    await this.architectTextInput.sendKeys(name);
  }

  public async getArchitectName(): Promise<string> {
    return ProjectCreationGlobals.architectName = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.architectTextInput.getWebElement()
    );
  }

  public async clearArchitectName() {
    await browserWaitUntilElementIsClickable(this.architectTextInput, ProjectCreationPage.timeout);
    await this.architectTextInput.click();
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

  public async editArchitectName(name: string = generateUniqueName(4)) {
    await this.clearArchitectName();
    await this.enterArchitectName(name);
    await this.getArchitectName();
  }

  public async hasDuplicates(arr: string[], valueToBeCheckedForDuplicateOccurence: string): Promise<boolean> {
    const count = arr.filter(x => x === valueToBeCheckedForDuplicateOccurence).length;
    if (count > 1) {
      return true;
    } else {
      return false;
    }
  }

  public async getArchitectErrorString(): Promise<string> {
    return await this.architectInputError.getText();
  }

  public async getListOfArchitectNames(): Promise<string[]> {
    ProjectCreationGlobals.listOfArchitectNames = await [];
    await this.architectSuggestion.each(async item => {
      await browser.driver
        .actions()
        .mouseMove(item)
        .perform();
      const text = await item.getAttribute('title');
      await ProjectCreationGlobals.listOfArchitectNames.push(text);
    });
    return await ProjectCreationGlobals.listOfArchitectNames;
  }

  public async isRelevantArchitectSuggestionsDisplayedForTheEnteredSearchTerm(searchTerm: string): Promise<boolean> {
    const results: boolean[] = await [];
    const listItems = await this.getListOfArchitectNames();
    for (const listItem of listItems) {
      await results.push(
        listItem.toString().includes(searchTerm) ||
          listItem.toString().includes(searchTerm.toLocaleUpperCase()) ||
          listItem.toString().includes(searchTerm.toLocaleLowerCase())
      );
    }
    return await results.every(result => result === true);
  }

  public async isArchitectNameAcceptsInvalidCharacters(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      let createButtonState = true;
      await this.editArchitectName(char);
      borderBottomColor = await this.architectInputBar.getCssValue('border-bottom-color');
      createButtonState = await this.isCreateButtonEnabled();
      await results.push(
        (borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom) &&
          createButtonState === false
      );
    }
    return await results.every(result => result === true);
  }

  public async isClientNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.clientNameInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isClientNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.clientNameInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterClientName(name: string = generateUniqueName(4)) {
    await this.clickClientName();
    await this.clientNameTextInput.sendKeys(name);
  }

  public async getClientName(): Promise<string> {
    return ProjectCreationGlobals.clientName = await browser.driver.executeScript(
      'return arguments[0].value;',
      this.clientNameTextInput.getWebElement()
    );
  }

  public async clickClientName() {
    await browserWaitUntilElementIsClickable(this.clientNameTextInput, ProjectCreationPage.timeout);
    await this.clientNameTextInput.click();
  }

  public async clearClientName() {
    await this.clickClientName();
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

  public async editClientName(name: string = generateUniqueName(4)) {
    await this.clearClientName();
    await this.enterClientName(name);
    await this.getClientName();
  }

  public async getClientErrorString(): Promise<string> {
    return await this.clientNameInputError.getText();
  }

  public async getListOfClientNames(): Promise<string[]> {
    ProjectCreationGlobals.listOfClientNames = [];
    await this.clientNameSuggestion.each(async item => {
      await browser.driver.actions().mouseMove(await item).perform();
      const text = await item.getAttribute('title');
       ProjectCreationGlobals.listOfClientNames.push(await text);
    });
    return await ProjectCreationGlobals.listOfClientNames;
  }

  public async isRelevantClientNameSuggestionsDisplayedForTheEnteredSearchTerm(searchTerm: string): Promise<boolean> {
    const results: boolean[] = await [];
    const listItems = await this.getListOfClientNames();
    for (const listItem of listItems) {
      await results.push(
        listItem.toString().includes(searchTerm) ||
          listItem.toString().includes(searchTerm.toLocaleUpperCase()) ||
          listItem.toString().includes(searchTerm.toLocaleLowerCase())
      );
    }
    return await results.every(result => result === true);
  }

  public async isClientNameAcceptsInvalidCharacters(invalidCharArr: string[]): Promise<boolean> {
    const results: boolean[] = await [];
    const invalidCharacters: string[] = await invalidCharArr;
    for (const char of invalidCharacters) {
      let borderBottomColor: string = await '';
      await this.editClientName(char);
      borderBottomColor = await this.clientNameInputBar.getCssValue('border-bottom-color');
      await results.push(
        borderBottomColor === jsonCommon.borderBottomRgb.redBorderBottom ||
          borderBottomColor === jsonCommon.borderBottomRgba.redBorderBottom
      );
    }
    return await results.every(result => result === true);
  }

  public async clickClientArrowDropDown(indexNumber: number) {
    await this.clientNameArrowDropDown.get(indexNumber).click();
  }

  public async isClientDropDownBoxDisplayed(): Promise<boolean> {
    return await this.clientNameDropDown.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async selectAClientNameFromClientNamesList(clientName: string) {
    await browserWaitUntilElementIsClickable(this.clientNameTextInput, ProjectCreationPage.timeout);
    const result = await this.clientNameDropDown.isDisplayed();
    if (result === false) {
      await this.clickClientName();
    }
    await this.clientNameSuggestion
      .filter(async cname => {
        await browser.driver
          .actions()
          .mouseMove(await cname)
          .perform();
        const clientText = await cname.getText();
        return clientName === clientText;
      })
      .click();
    return ProjectCreationGlobals.selectedClientName = clientName;
  }

  public async isLocationFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.locationBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isLocationFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.locationBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterLocation(name: string = generateUniqueName(4)) {
    await this.locationInput.sendKeys(name);
  }

  public async getLocation(): Promise<string> {
    return (ProjectCreationGlobals.location = await this.locationInput.getAttribute('title'));
  }

  public async clearLocation() {
    await this.locationInput.click();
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

  public async editLocation(name: string = generateUniqueName(4)) {
    await this.clearLocation();
    await this.enterLocation(name);
    await this.getLocation();
  }

  public async getLocationErrorString(): Promise<string> {
    return await this.locationInputError.getText();
  }

  public async isClientAddressFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.clientAddressInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isClientAddressFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.clientAddressInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterClientAddress(name: string = generateUniqueName(4)) {
    await this.clientAddressInput.click();
    await this.clientAddressInput.sendKeys(name);
  }

  public async getClientAddress(): Promise<string> {
    return (ProjectCreationGlobals.clientAddress = await this.clientAddressInput.getAttribute('title'));
  }

  public async clearClientAddress() {
    await this.clientAddressInput.click();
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

  public async editClientAddress(name: string = generateUniqueName(4)) {
    await this.clearClientAddress();
    await this.enterClientAddress(name);
    await this.getClientAddress();
  }

  public async getClientAddressErrorString(): Promise<string> {
    return await this.clientAddressError.getText();
  }

  public async getUploadedImageName(): Promise<string> {
    return await this.imageText.getText();
  }

  public async getBrowseRemoveOptionText(): Promise<string> {
    return await this.imageBrowseRemoveOption.getText();
  }

  public async isDragAndDropHintTextDisplayed(): Promise<boolean> {
    return await this.dragAndDropHintText.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

}
