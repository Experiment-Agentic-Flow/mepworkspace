import { by, element, browser, protractor, $ } from 'protractor';
import { LoginPage } from '../pageObjects/loginPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { Common } from '../utils/common.util';
import { QuickAccessMenu } from '../pageObjects/quickAccessMenuPage';
import { CreateNewProject } from '../pageObjects/createNewProjectPage';

const params = browser.params;
const loginPage = new LoginPage();
const dashboardPage = new DashboardPage();
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const quickAccessMenu = new QuickAccessMenu();
const createNewProject = new CreateNewProject();
const projectName = common.fnRandomChar()

const jsonCommonData = require('../testData/commonData.json')
const jsonTextBoxInput = jsonCommonData.textBoxInput;

const jsonCreateNewProjectPage = require('../testData/createNewProjectData.json')
const jsonCreateNewProjectPage1 = jsonCreateNewProjectPage.createNewProjectPage1;
const jsonCreateNewProjectPage2 = jsonCreateNewProjectPage.createNewProjectPage2;
const jsonCreateNewProjectPage3 = jsonCreateNewProjectPage.createNewProjectPage3;


describe('Create new project validation', () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it('Clicking on the Project to create a new project from the quick access menu', () => {
        quickAccessMenu.dropdownmenu.click();
        quickAccessMenu.project.click();
    });

    it('Verify the presence of title in project creation page 1', () => {
        expect(createNewProject.page1Header.getText()).toBe(jsonCreateNewProjectPage1.headerTextPage1);
    });

    it('Verify that the presence of project step indicator', () => {
        expect(createNewProject.stepIndicator.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Creation Project name text box is presents', () => {
        expect(createNewProject.projectNameInput.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Creation project image is presents', () => {
        expect(createNewProject.browseImageOption.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Creation project code is presents', () => {
        expect(createNewProject.projectCodeBorderBottom.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Creation project code is presents', () => {
        expect(createNewProject.projectCodeBorderBottom.isDisplayed()).toBeTruthy();
    });

    it('Verify that the project creation next button is in disable state', () => {
        expect(createNewProject.nextButton.isEnabled()).toBeFalsy();
    });

    it('Next button should be enabled on entering a project name', () => {
        createNewProject.projectNameInput.sendKeys(projectName)
        expect(createNewProject.nextButton.isEnabled()).toBeTruthy();
    });

    it('On clearing the project name error message should be displayed', () => {
        common.deleteText(createNewProject.projectNameInput)
        expect(createNewProject.nextButton.isEnabled()).toBeFalsy();
        createNewProject.projectNameInput.sendKeys(protractor.Key.TAB);
        expect(createNewProject.projectNameError.getText()).toContain(jsonCreateNewProjectPage1.projectNameErrorRequiredField);
        common.borderbottomred(createNewProject.projectNameBorderBottom)
    })

    it('Entering a blank space into the project name field should display the error message', () => {
        common.deleteText(createNewProject.projectNameInput);
        createNewProject.projectNameInput.sendKeys(protractor.Key.SPACE);
        createNewProject.projectNameInput.sendKeys(protractor.Key.TAB);
        expect(createNewProject.projectNameError.getText()).toContain(jsonCreateNewProjectPage1.projectNameErrorRequiredField);
        common.borderbottomred(createNewProject.projectNameBorderBottom);
        createNewProject.projectNameInput.sendKeys(protractor.Key.ESCAPE);
    })

    it('Project name field should accept only 150 characters', () => {
        quickAccessMenu.dropdownmenu.click();
        quickAccessMenu.project.click();
        createNewProject.projectNameInput.sendKeys(jsonTextBoxInput.input150Characters);
        expect(createNewProject.projectNameError.getText()).toContain(jsonCreateNewProjectPage1.projectNameErrorLimit150Characters);
        common.borderbottomred(createNewProject.projectNameBorderBottom);
        common.deleteText(createNewProject.projectNameInput);
    })

    it('Verify that the project name should have label', () => {
        createNewProject.projectNameInput.sendKeys(projectName);
        expect(createNewProject.projectNameLabel.isEnabled()).toBeTruthy();
        expect(createNewProject.projectNameLabel.getText()).toContain(jsonCreateNewProjectPage1.projectNameLabel);
    })

    it('Verify that while click on the project name field it should trigger a blue highlighted line under the field', () => {
        common.borderbottomblue(createNewProject.projectNameBorderBottom);
    })

    it('Project name field placeholder should display upon clear the entered tex', () => {
        expect(createNewProject.projectNameInput.getAttribute("placeholder")).toContain("Project Name")
        common.deleteText(createNewProject.projectNameInput);
    })

    it('Project name field accepts alphanumeric', () => {
        createNewProject.projectNameInput.sendKeys(jsonTextBoxInput.inputAlphanumeric);
        expect(createNewProject.projectNameInput.getAttribute("title")).toContain(jsonTextBoxInput.inputAlphanumeric);
        common.deleteText(createNewProject.projectNameInput);
    })

    it('Project name field accepts supported special character "-"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "-", createNewProject.projectNameBorderBottom);
    })

    it('Project name field accepts supported special character "\'"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "\'", createNewProject.projectNameBorderBottom);
    })

    it('Project name field accepts supported special character "."', () => {
        common.supportedCharacters(createNewProject.projectNameInput, ".", createNewProject.projectNameBorderBottom);
    })

    it('Project name field accepts supported special character "_"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "_", createNewProject.projectNameBorderBottom);
    })

    it('Project name field accepts supported special character "+"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "+", createNewProject.projectNameBorderBottom);
    })

    it('Project name field accepts supported special character "!"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "!", createNewProject.projectNameBorderBottom);
    });

    it('Project name field accepts supported special character "@"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "@", createNewProject.projectNameBorderBottom);
    });

    it('Project name field accepts supported special character "#"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "#", createNewProject.projectNameBorderBottom);
    });

    it('Project name field accepts supported special character "$"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "$", createNewProject.projectNameBorderBottom);
    });

    it('Project name field accepts supported special character "%"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "%", createNewProject.projectNameBorderBottom);
    });

    it('Project name field accepts supported special character "&"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "&", createNewProject.projectNameBorderBottom);
    })

    it('Project name field accepts supported special character "*"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "*", createNewProject.projectNameBorderBottom);
    });

    it('Project name field accepts supported special character "^"', () => {
        common.supportedCharacters(createNewProject.projectNameInput, "^", createNewProject.projectNameBorderBottom);
    });

    it('Project name field should not accept unsupported special character "("', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "(", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character ")"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, ")", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "="', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "=", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "|"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "|", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "}"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "}", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "{"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "{", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character ":"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, ":", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "?"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "?", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character ">"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, ">", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "<"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "<", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "\"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "\\", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "]"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "]", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "["', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "[", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character ";"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, ";", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character "/"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, "/", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name field should not accept unsupported special character ","', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectNameInput, ",", createNewProject.projectNameBorderBottom);
        common.retrieveErrorString(createNewProject.projectNameError, jsonCreateNewProjectPage1.projectNameErrorUnSupportedCharacter);
        common.deleteText(createNewProject.projectNameInput);
    });

    it('Project name should allow duplications', () => {
        createNewProject.projectNameInput.sendKeys(jsonCreateNewProjectPage1.myProject);
        createNewProject.projectNameInput.sendKeys(protractor.Key.TAB);
        expect(createNewProject.projectNameError.isEnabled()).toBeFalsy();
        common.deleteText(createNewProject.projectNameInput);;
        createNewProject.projectNameInput.sendKeys(projectName);
    })

    it('Hitting tab on project name field should shift the focus to browse option', () => {
        createNewProject.projectNameInput.sendKeys(protractor.Key.TAB);
    })

    it('Project image should accept .jpg format', () => {
        common.fileUpLoad('../testData/Images/apple.jpg', createNewProject.browseImageUpload)
    });

    it('Removes the project image', () => {
        createNewProject.browseImageOption.click();
    });

    it('Project image should accept .gif format', () => {
        common.fileUpLoad('../testData/Images/apple.gif', createNewProject.browseImageUpload);
    });

    it('Removes the project image', () => {
        createNewProject.browseImageOption.click();
    });

    it('Project image should accept .png format', () => {
        common.fileUpLoad('../testData/Images/apple.png', createNewProject.browseImageUpload);
    });

    it('Verify that the project code should have the label', () => {
        createNewProject.projectCodeInput.sendKeys(projectName);
        expect(createNewProject.projectCodeLabel.isEnabled()).toBeTruthy();
        expect(createNewProject.projectCodeLabel.getText()).toContain(jsonCreateNewProjectPage1.projectCodeLabel);
        common.deleteText(createNewProject.projectCodeInput);
    })

    it('Verify that the project code should have border bottom should be a blue color', () => {
        createNewProject.projectCodeInput.sendKeys(projectName);
        common.borderbottomblue(createNewProject.projectCodeBorderBottom);
        common.deleteText(createNewProject.projectCodeInput);
    });

    it('Project code must accept only 65 characters', () => {
        createNewProject.projectCodeInput.sendKeys(jsonTextBoxInput.input65Characters);
        common.borderbottomred(createNewProject.projectCodeBorderBottom);
        expect(createNewProject.projectCodeError.getText()).toBe(jsonCreateNewProjectPage1.projectCodeErrorLimit65Characters);
        common.deleteText(createNewProject.projectCodeInput);
    });

    it('Project code field accepts alphanumeric', () => {
        common.supportedCharacters(createNewProject.projectCodeInput, jsonTextBoxInput.inputAlphanumeric, createNewProject.projectCodeBorderBottom)
    });

    it('Project code field should not allow special characters as input', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectCodeInput, jsonCreateNewProjectPage1.projectCodeInputSpecialCharacters, createNewProject.projectCodeBorderBottom);
        common.retrieveErrorString(createNewProject.projectCodeError, jsonCreateNewProjectPage1.projectCodeErrorAcceptedCharacters);
        common.deleteText(createNewProject.projectCodeInput);
    });


    it('Project code field placeholder should display upon clear the entered text', () => {
        expect(createNewProject.projectCodeInput.getAttribute("placeholder")).toContain(jsonCreateNewProjectPage1.projectCodeWaterMark)
    })

    it('Clicking on the next button to project creation page 2 from project creation page 1', () => {
        createNewProject.nextButton.click();
        browserWaitHelper.waitForElement(createNewProject.page2Header);
    });

    it('Verify the presence of title in project creation page 2', () => {
        expect(createNewProject.page2Header.getText()).toBe(jsonCreateNewProjectPage2.headerTextPage2);
    });

    it('Verify that the presence of project step indicator', () => {
        expect(createNewProject.stepIndicator.isDisplayed()).toBeTruthy();
    });

    it('Verify that the previous button functionality', () => {
        createNewProject.previousButton.click();
        expect(createNewProject.page1Header.getText()).toBe(jsonCreateNewProjectPage1.headerTextPage1);
        createNewProject.nextButton.click();
    })

    it('Clicking on the next button to project creation page 3 from project creation page 2', () => {
        createNewProject.nextButton.click();
        browserWaitHelper.waitForElement(createNewProject.page3Header);
    });

    it('Verify the presence of title in project creation page 3', () => {
        expect(createNewProject.page3Header.getText()).toBe(jsonCreateNewProjectPage3.headerTextPage3);
    });

    it('Verify that the presence of project step indicator', () => {
        expect(createNewProject.stepIndicator.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Creation Location field is presents', () => {
        expect(createNewProject.locationInput.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Creation Architect field is presents', () => {
        expect(createNewProject.architectInput.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Creation Client Name field is presents', () => {
        expect(createNewProject.clientNameInput.isDisplayed()).toBeTruthy();
    });

    it('Verify that the Project Client Address field is presents', () => {
        expect(createNewProject.clientAddressInput.isDisplayed()).toBeTruthy();
    });

    it('The error message should be displayed upon entering a blank space - architect', () => {
        createNewProject.architectInput.sendKeys(protractor.Key.SPACE);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorBlankText);
        common.deleteText(createNewProject.architectInput);
    })

    it('User enters a blank space in combination with a letter or word - Architect', () => {
        common.supportedCharacters(createNewProject.architectInput, jsonCreateNewProjectPage3.headerTextPage3, createNewProject.architectBorderBottom);
    })

    it('Architect field accepts supported special character "-"', () => {
        common.supportedCharacters(createNewProject.architectInput, "-", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "\'"', () => {
        common.supportedCharacters(createNewProject.architectInput, "\'", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "\""', () => {
        common.supportedCharacters(createNewProject.architectInput, "\"", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "."', () => {
        common.supportedCharacters(createNewProject.architectInput, ".", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "_"', () => {
        common.supportedCharacters(createNewProject.architectInput, "_", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "+"', () => {
        common.supportedCharacters(createNewProject.architectInput, "+", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "!"', () => {
        common.supportedCharacters(createNewProject.architectInput, "!", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "@"', () => {
        common.supportedCharacters(createNewProject.architectInput, "@", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "#"', () => {
        common.supportedCharacters(createNewProject.architectInput, "#", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "$"', () => {
        common.supportedCharacters(createNewProject.architectInput, "$", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "%"', () => {
        common.supportedCharacters(createNewProject.architectInput, "%", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "&"', () => {
        common.supportedCharacters(createNewProject.architectInput, "&", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "*"', () => {
        common.supportedCharacters(createNewProject.architectInput, "*", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character ";"', () => {
        common.supportedCharacters(createNewProject.architectInput, ";", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character ":"', () => {
        common.supportedCharacters(createNewProject.architectInput, ":", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character ","', () => {
        common.supportedCharacters(createNewProject.architectInput, ",", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "?"', () => {
        common.supportedCharacters(createNewProject.architectInput, "?", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "="', () => {
        common.supportedCharacters(createNewProject.architectInput, "=", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "~"', () => {
        common.supportedCharacters(createNewProject.architectInput, "~", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "("', () => {
        common.supportedCharacters(createNewProject.architectInput, "(", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character ")"', () => {
        common.supportedCharacters(createNewProject.architectInput, ")", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "["', () => {
        common.supportedCharacters(createNewProject.architectInput, "[", createNewProject.architectBorderBottom);
    });

    it('Architect field accepts supported special character "]"', () => {
        common.supportedCharacters(createNewProject.architectInput, "]", createNewProject.architectBorderBottom);
    });

    it('Architect field should not accept unsupported special character "^"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "^", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character "{"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "{", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character "}"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "}", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character "\\"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "\\", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character "|"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "|", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character "<"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "<", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character ">"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, ">", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character "/"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "/", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('Architect field should not accept unsupported special character "`"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.architectInput, "`", createNewProject.architectBorderBottom);
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorUnsupportedCharacters);
        common.deleteText(createNewProject.architectInput);
    });

    it('User can able to open and close the architect drop down suggestion by clicking on the dropdown arrow', () => {
        createNewProject.architectDropDownArrow.click();
        expect(createNewProject.architectDropDownList.isDisplayed()).toBeTruthy();
        createNewProject.architectDropDownArrow.click();
    })

    it('Clicking on Architect field drop-down arrow should display the drop-down list and drop-down list should be closed upon clicking outside', () => {
        createNewProject.architectDropDownArrow.click();
        expect(createNewProject.architectDropDownList.isDisplayed()).toBeTruthy();
        createNewProject.stepIndicator.click();
    })

    it('Error message should be displayed upon entering 2 charcters - Architect', () => {
        createNewProject.architectInput.sendKeys("ve");
        expect(createNewProject.architectError.isDisplayed()).toBeTruthy();
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.architectErrorMinimum3Characters);
        common.deleteText(createNewProject.architectInput);
    });


    it('Upon entering the architect name with minimum 3 char, closest matches should be displayed', () => {
        common.deleteText(createNewProject.architectInput);
        createNewProject.compareDropDownItemsWithExpectedList(createNewProject.architectInput, createNewProject.architectDropDownList, createNewProject.architectDropDownListItems);
    })

    it('Architect field must accept only 256 characters', () => {
        createNewProject.architectInput.sendKeys(jsonTextBoxInput.input256Characters);
        common.borderbottomred(createNewProject.architectBorderBottom);
        expect(createNewProject.architectError.getText()).toBe(jsonCreateNewProjectPage3.architectErrorMaximum256Characters);
        common.deleteText(createNewProject.architectInput);
    })

    it('An error message should be displayed upon entering a blank space - Client Name', () => {
        createNewProject.clientNameInput.sendKeys(protractor.Key.SPACE);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorBlankText);
        common.deleteText(createNewProject.clientNameInput);
    })

    it('User enters a blank space in combination with a letter or word - Client Name', () => {
        common.supportedCharacters(createNewProject.clientNameInput, jsonCreateNewProjectPage3.headerTextPage3, createNewProject.clientNameBorderBottom);
    })

    it('Client Name field accepts supported special character "-"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "-", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "\'"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "\'", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "\""', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "\"", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "."', () => {
        common.supportedCharacters(createNewProject.clientNameInput, ".", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "_"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "_", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "+"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "+", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "!"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "!", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "@"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "@", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "#"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "#", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "$"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "$", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "%"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "%", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "&"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "&", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "*"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "*", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character ";"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, ";", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character ":"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, ":", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character ","', () => {
        common.supportedCharacters(createNewProject.clientNameInput, ",", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "?"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "?", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "="', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "=", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "~"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "~", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "("', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "(", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character ")"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, ")", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "["', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "[", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field accepts supported special character "]"', () => {
        common.supportedCharacters(createNewProject.clientNameInput, "]", createNewProject.clientNameBorderBottom);
    });

    it('Client Name field should not accept unsupported special character "^"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "^", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character "{"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "{", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character "}"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "}", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character "\\"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "\\", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character "|"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "|", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character "<"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "<", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character ">"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, ">", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character "/"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "/", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('Client Name field should not accept unsupported special character "`"', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.clientNameInput, "`", createNewProject.clientNameBorderBottom);
        common.retrieveErrorString(createNewProject.clientNameError, jsonCreateNewProjectPage3.clientNameErrorUnsupportedCharacters);
        common.deleteText(createNewProject.clientNameInput);
    });

    it('User can able to open and close the Client Name drop-down suggestion by clicking on the dropdown arrow', () => {
        createNewProject.clientNameDropDownArrow.click();
        expect(createNewProject.clientNameDropDownList.isDisplayed()).toBeTruthy();
        createNewProject.clientNameDropDownArrow.click();
    })

    it('Clicking on the Client Name drop-down arrow should display the drop-down list and drop-down list should be closed upon clicking outside', () => {
        createNewProject.clientNameDropDownArrow.click();
        expect(createNewProject.clientNameDropDownList.isDisplayed()).toBeTruthy();
        createNewProject.stepIndicator.click();
    })

    it('Error message should be displayed upon entering 2 charcters - Client Name', () => {
        createNewProject.clientNameInput.sendKeys("ve");
        expect(createNewProject.clientNameError.isDisplayed()).toBeTruthy();
        common.retrieveErrorString(createNewProject.architectError, jsonCreateNewProjectPage3.clientNameErrorMinimum3Characters);
        common.deleteText(createNewProject.architectInput);
    });


    it('Upon entering the Client name with a minimum of 3 char, closest matches should be displayed', () => {
        common.deleteText(createNewProject.architectInput);
        createNewProject.compareDropDownItemsWithExpectedList(createNewProject.clientNameInput, createNewProject.clientNameDropDownList, createNewProject.clientNameDropDownListItems);
    });

    it('Client Name field must accept only 256 characters', () => {
        createNewProject.clientNameInput.sendKeys(jsonTextBoxInput.input256Characters);
        common.borderbottomred(createNewProject.clientNameBorderBottom);
        expect(createNewProject.clientNameError.getText()).toBe(jsonCreateNewProjectPage3.clientNameErrorMaximum256Characters);
        common.deleteText(createNewProject.clientNameInput);
    })

    it('Project size field must accept only up to 15 digits', () => {
        createNewProject.projectSizeInput.sendKeys(jsonTextBoxInput.inputNumbers);
        common.borderbottomred(createNewProject.projectSizeBorderBottom);
        expect(createNewProject.projectSizeError.getText()).toBe(jsonCreateNewProjectPage3.projectSizeErrorLimit15Characters);
        common.deleteText(createNewProject.projectSizeInput);
    })

    it('Error message should be displayed upon entering a blank space - Project size', () => {
        createNewProject.projectSizeInput.sendKeys(protractor.Key.SPACE);
        common.retrieveErrorString(createNewProject.projectSizeError, jsonCreateNewProjectPage3.projectSizeErrorUnsupportedInput);
        common.deleteText(createNewProject.projectSizeInput);
    })

    it('Project size field should not accept special characters', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectSizeInput, jsonCreateNewProjectPage3.projectSizeSupportedCharacters, createNewProject.projectSizeBorderBottom);
        common.retrieveErrorString(createNewProject.projectSizeError, jsonCreateNewProjectPage3.projectSizeErrorUnsupportedInput);
        common.deleteText(createNewProject.projectSizeInput);
    });

    it('Project size field should not accept characters', () => {
        common.textFieldShouldNotAcceptUnsupportedCharacters(createNewProject.projectSizeInput, jsonCreateNewProjectPage1.myProject, createNewProject.projectSizeBorderBottom);
        common.retrieveErrorString(createNewProject.projectSizeError, jsonCreateNewProjectPage3.projectSizeErrorUnsupportedInput);
        common.deleteText(createNewProject.projectSizeInput);
    });

    it('Project inventory page should be loaded upon clicking create button on page 3', () => {
        createNewProject.createButton.click();
    })

});
