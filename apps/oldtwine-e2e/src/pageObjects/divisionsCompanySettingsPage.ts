import { browser, by, element, protractor } from 'protractor';
import { Common } from "../utils/common.util";
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";
import { NavigationHelper } from '../utils/navigationHelper.util';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();


const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');

const newDivisionName = common.fnRandomChar();
const copyOfNewlyAddedDivision = [];


export class CompanyDivisions {

    divisionTableRows = element.all(by.css("#division-table > tbody > tr:nth-child(2)"));
    divisionsList = element.all(by.css("input[placeholder='Enter division/group name']"));
    companySettingsHeader = element(by.id("admin-title-text"));
    companyDivisionsGroupsHeader = element(by.id("divisions-label"));
    mailIconCorporateHeadquaters = element(by.css("#division-email-1Bar > div > mat-icon"));
    mailIconNewDivision = element(by.css("#division-email-undefinedBar > div > mat-icon"));
    divisionNameColumnHeader = element(by.id("division-name-column-label"));
    divisionCityColumnHeader = element(by.id("division-locality-column-label"));
    divisionStateColumnHeader = element(by.id("division-region-column-label"));
    divisionMainContactColumnHeader = element(by.id("division-contact-column-label"));
    divisionNameTextHQ = element(by.id("division-name-1"));
    cityTextHQ = element(by.id("division-locality-1"));
    stateTextHQ = element(by.id("division-region-1"));
    mainContactTextHQ = element(by.id("division-email-1"));
    cityNewDivision = element(by.id("division-locality-undefined"));
    stateNewDivision = element(by.id("division-region-undefined"));
    mainContactNewDivision = element(by.id("division-email-undefined"));
    newlyAddedDivisionName = element(by.id("division-name-undefinedBar"));
    newDivisionError = element(by.id("division-name-undefinedError"));
    newlyAddedDivisionColumnsBg = element.all(by.css("td[class='row-header-new']"));
    divisionKebabIcon = element.all(by.id("bsdropdown-button-undefined"));
    deleteOption = element(by.id("bsdropdown-noroute-item-Delete"));
    divisionComboBox1 = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div"));
    divisionDropDownList1 = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div > div:nth-child(2)"));
    divisionDropDown1ListItems = element.all(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div > div:nth-child(2) > div  > span"));
    deleteOptionNewDivisionText = element(by.xpath("//input[@id='division-name-undefined']/ancestor::tr/td[5]/div/div/more-menu/div/ul/li/a"));
    deleteOptionNewDivision = element(by.xpath("//input[@id='division-name-undefined']/ancestor::tr/td[5]/div/div/more-menu/div/ul/li"));
    snackbarUndo = element(by.xpath("/html/body/app-startup/admin-portal-root/div/div[2]/div[2]/snackbar/div/table/tbody/tr/td[2]/span"));
    addButton = element(by.css("primary-button[id='division-add-button']"));
    newDivisionTextInput = element(by.css("input[id='division-name-undefined']"));
    divisionsSnackbar = element(by.css("tr td[class='snacktext']"));

    //Method to available divisions list from company setting page
    retrieveAvailableListOfDivisions(): any {
        this.divisionsList.each((division) => {
            browser.actions().mouseMove(division).perform();
            division.getAttribute("title").then((divisionName) => {
                MyGlobals.divisionsList.push(divisionName);
            })
        })
        return MyGlobals.divisionsList;
    }

    //Method to click on the add button
    clickOnAddButton(): void {
        browser.actions().mouseMove(this.addButton).perform();
        this.addButton.getText().then((text) => {
            expect(text).toContain(jsonCompanyDivisions.buttonText.add)
        })
        browser.sleep(5000);
        browserWaitHelper.waitForElementToBeClickable(this.addButton);
        this.addButton.click();
    }

    //Method to add new division in company settings page
    async addNewDivision(): Promise<any> {
        this.clickOnAddButton();
        this.newDivisionTextInput.sendKeys(newDivisionName);
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            browserWaitHelper.waitForTextToBePresentInElement(this.divisionsSnackbar, jsonCompanyDivisions.snackBar.divisionAddedSnackBar);
            this.divisionsList.last().getAttribute("title").then((text) => {
                MyGlobals.newlyAddedDivision = text;
            });
        })
        return MyGlobals.newlyAddedDivision;
    }

    //Method to delete a newly added division
    deleteNewlyAddedDivision(): void {
        browser.sleep(3000)
        const title = MyGlobals.newlyAddedDivision;
        const moreButtonNewDivision = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div'))
        const deleteButton = element.all(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li')).get(1)
        browser.actions().mouseMove(moreButtonNewDivision).perform()
        common.clickOnElement(moreButtonNewDivision);
        common.clickOnElement(deleteButton);
    }

    // Method to verify that the deleted division gets displayed once the user selects undo from the snackbar
    verifyUndoDelete(): void {
        const title = MyGlobals.newlyAddedDivision;
        const deletedDivision = element(by.xpath('//input[@title="' + title + '"]'));
        this.snackbarUndo.click();
        expect(deletedDivision.isDisplayed()).toBeTruthy();
    }

    // Method to verify that snackbar is displayed after deleting the division
    deleteExistingDivision(): void {
        const title = MyGlobals.newlyAddedDivision;
        const kebabIconNewlyAddedDivision = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/button'));
        const deleteOption = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li[2]'));
        browser.sleep(4000);
        kebabIconNewlyAddedDivision.click();
        deleteOption.click();
        expect(this.divisionsSnackbar.isDisplayed).toBeTruthy();
    }


    // Method to verify that snackbar is displayed after deleting the existing copy of newly added division
    deleteExistingCopyOfNewlyAddedDivision(): void {
        const title = MyGlobals.newlyAddedDivision;
        const kebabIconCopyOfNewlyAddedDivision = element(by.xpath('//input[@title="Copy 1 of ' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/button'));
        const deleteOption = element(by.xpath('//input[@title="Copy 1 of ' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li[2]'));
        browser.sleep(4000);
        kebabIconCopyOfNewlyAddedDivision.click();
        deleteOption.click();
        expect(this.divisionsSnackbar.isDisplayed).toBeTruthy();
    }

    //Method to verify that the division drop down list doesn't contain deleted copy of newly added division
    verifyDeletedCopyOfNewlyAddedDivisionIsNotDispalyedInDivisionDropDownList(): any {
        const arr = [];
        browser.sleep(5000)
        common.clickOnElement(this.divisionComboBox1);
        this.divisionDropDown1ListItems.each((division) => {
            browser.actions().mouseMove(division).perform();
            division.getAttribute("title").then((divisionName) => {
                const divisionUpperCase = divisionName.toUpperCase();
                arr.push(divisionUpperCase);
                MyGlobals.divisionDropDownListItems = arr.sort()
            })
        }).then(() => {
            expect(MyGlobals.divisionDropDownListItems).not.toContain(copyOfNewlyAddedDivision)
        })
    }


    // Method to verify that the user is able to undo duplicated division
    verifyUndoDuplicate(): any {
        const title = MyGlobals.newlyAddedDivision;
        const duplicatedNameText = element(by.xpath('//input[@title="Copy 1 of ' + title + '"]/ancestor::tr/td[1]/div/text-input/div/input'));
        browser.actions().mouseMove(duplicatedNameText).perform();
        duplicatedNameText.getAttribute("title").then((duplicatedDivision) => {
            this.snackbarUndo.click().then(() => {
                this.retrieveAvailableListOfDivisions();
                expect(MyGlobals.divisionsList).not.toContain(duplicatedDivision)
            })
        })
    }

    // Method to verify that the newly added division has both delete and duplicate option
    ensurePresenceOfDeleteAndDuplicateOption(): void {
        const title = MyGlobals.newlyAddedDivision;
        const kebabIconNewlyAddedDivision = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/button'));
        const deleteText = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li[2]/a'));
        const duplicateText = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li[1]/a'));
        kebabIconNewlyAddedDivision.click();
        expect(duplicateText.getAttribute("title")).toBe(jsonCompanyDivisions.kebabOptions.duplicateText);
        expect(deleteText.getAttribute("title")).toBe(jsonCompanyDivisions.kebabOptions.deleteText);
    }

    // Method to verify that the user should be able to create a duplicate of an existing division
    createDuplicateOfAnExistingDivision(): void {
        const title = MyGlobals.newlyAddedDivision;
        const kebabIconNewlyAddedDivision = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/button'));
        const duplicateOption = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li[1]'));
        const duplicatedDivision = element(by.xpath('//input[@title="Copy of ' + title + '"]/ancestor::tr/td[1]/div/text-input/div/input'));
        browser.sleep(8000);
        browser.actions().mouseMove(kebabIconNewlyAddedDivision).click().perform();
        duplicateOption.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.divisionsSnackbar, jsonCompanyDivisions.snackBar.divisionDuplicatedSnackBar)
        browser.actions().mouseMove(duplicatedDivision).perform().then(() => {
            expect(duplicatedDivision.isDisplayed()).toBeTruthy();
        })
    }

    // Method to verify that the user should be able to create a duplicate of an existing copy of newly added division
    createDuplicateOfAnExistingCopyOfNewlyAddedDivision(): void {
        const title = MyGlobals.newlyAddedDivision;
        const kebabIconCopyOfNewlyAddedDivision = element(by.xpath('//input[@title="Copy of ' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/button'));
        const duplicateOption = element(by.xpath('//input[@title="Copy of ' + title + '"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li[1]'));
        const duplicatedDivision = element(by.xpath('//input[@title="Copy 1 of ' + title + '"]/ancestor::tr/td[1]/div/text-input/div/input'));
        browser.sleep(5000);
        browser.actions().mouseMove(kebabIconCopyOfNewlyAddedDivision).click().perform();
        duplicateOption.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.divisionsSnackbar, jsonCompanyDivisions.snackBar.divisionDuplicatedSnackBar)
        browser.actions().mouseMove(duplicatedDivision).perform().then(() => {
            duplicatedDivision.getText().then((txt) => {
                copyOfNewlyAddedDivision.push(txt)
                expect(duplicatedDivision.isDisplayed()).toBeTruthy();
            })
        })
    }

    //Method to ensure that the user is able to select copy of newly added division from the division drop down list
    selectCopyOfNewlyAddedDivision(): any {
        const title = MyGlobals.newlyAddedDivision;
        const copyOfAddedDivision = element(by.css('.list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div > div:nth-child(2) > div > span[title="Copy of ' + title + '"]'));
        navigationHelper.navigateToUsersPage();
        browser.sleep(4000);
        common.clickOnElement(this.divisionComboBox1);
        browser.actions().mouseMove(copyOfAddedDivision).perform();
        copyOfAddedDivision.click();
    }

    // Method to verify division input fields should not accept more than 100 characters
    validateMaxLengthForCityStateMainContact(colNumber, inputValue, errMsg): void {
        const title = MyGlobals.newlyAddedDivision;
        const columnNumber = colNumber;
        const cityTextInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        const cityError = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/text-input-error/div[1]'));
        browser.navigate().refresh();
        browser.actions().mouseMove(cityTextInput).perform();
        common.clearTextFieldAndInputText(cityTextInput, inputValue);
        // common.borderbottomred(cityError);
        common.retrieveErrorString(cityError, errMsg);
    }

    // Method to verify that the division input fields accepts allowed special characters
    cityStateMainContactShouldAcceptAllowedSplChar(colNumber, splchar): void {
        const title = MyGlobals.newlyAddedDivision;
        const columnNumber = colNumber;
        const cityTextBox = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div'));
        const cityTextInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        common.clearTextFieldAndInputText(cityTextInput, splchar);
        common.borderbottomblue(cityTextBox);
    }

    //Method to validate tooltip 
    validateTooltipForCityStateMainContact(colNumber, inputValue): void {
        const columnNumber = colNumber;
        const title = MyGlobals.newlyAddedDivision;
        const textInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        common.clearTextFieldAndInputText(textInput, inputValue);
        expect(textInput.getAttribute("title")).toBe(inputValue);
    }

    // Method to verify that the lengthy division/group input field gets truncated with ellipsis
    ensureLengthyCityStateMainContactNameTruncates(colNumber, cssValue): void {
        const columnNumber = colNumber;
        const title = MyGlobals.newlyAddedDivision;
        const cityTextInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        expect(cityTextInput.getCssValue("text-overflow")).toBe(cssValue);
    }

    // Method to verify that the input field changes to display its edit status when it has cursor focus
    blueBorderBottomCityStateMainContact(colNumber): void {
        const title = MyGlobals.newlyAddedDivision;
        const columnNumber = colNumber;
        const stateTextInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        const cityTextBox = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div'));
        stateTextInput.click();
        common.borderbottomblue(cityTextBox);
    }

    // Method to verify that the tooltip is displayed for division name
    verifyTooltip(): any {
        const title = MyGlobals.newlyAddedDivision;
        const toolTip = element(by.css('table > tbody > tr > td > div > text-input > div > input[title="' + title + '"]'));
        browser.sleep(2000);
        expect(toolTip.isDisplayed()).toBeTruthy();
    }

    // Method to ensure that the division input field supports alphaNumeric characters 
    cityStateMainContactShouldAcceptAlphanumericCharacters(colNumber, alphanum, snackbarmsg): any {
        const title = MyGlobals.newlyAddedDivision;
        const columnNumber = colNumber;
        const cityTextInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        const cityTextBox = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div'));
        common.clearTextFieldAndInputText(cityTextInput, alphanum);
        common.borderbottomblue(cityTextBox);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        browserWaitHelper.waitForTextToBePresentInElement(this.divisionsSnackbar, snackbarmsg);
        browser.sleep(5000);
    }

    // Method to ensure that the division name field supports alphaNumeric characters 
    divisionNameShouldAcceptAlphanumericCharacters(): any {
        browser.sleep(5000);
        this.addButton.click();
        browser.actions().mouseMove(this.newDivisionTextInput).click().perform();
        common.clearTextFieldAndInputText(this.newDivisionTextInput, jsonCompanyDivisions.companyDivisionsTextInput.alphaNumeric);
        common.borderbottomblue(this.newlyAddedDivisionName).then(() => {
            browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        })
        expect(this.divisionsSnackbar.getText()).toBe(jsonCompanyDivisions.snackBar.divisionAddedSnackBar);
    }

    //Method to verify border bottom red color
    borderbottomredcolor(ele): any {
        expect(ele.getCssValue("border-bottom")).toContain(jsonCompanyDivisions.colorCode.redBorderBottom);
    }

    //Method to retrieve HTML attribute value
    retrieveHtmlAttributeValue(ele, attributeName, expectedValue): void {
        ele.getAttribute(attributeName).then(function (value) {
            expect(value).toEqual(expectedValue);
        })
    }

    //Method to Verify that error message is displayed when the user enters an unsupported special character in division
    unsupported(specialChar, textInputBox, errMsg, expectedErrorString): void {
        textInputBox.clear();
        textInputBox.sendKeys(specialChar).then(() => {
            errMsg.getText().then((txt) => {
                expect(txt).toBe(expectedErrorString);
            });
            errMsg.getCssValue("color").then((colors) => {
                expect(colors).toBe(jsonCompanyDivisions.colorCode.errorColor);
            })
        });
    }

    //Method to Verify that error message is displayed when the user enters an unsupported special character in division name field
    unsupportedCharName(): void {

        const unSupportedChar = [this.unsupported("{", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("(", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("}", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported(")", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported(",", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("/", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported(":", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported(";", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported(">", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("<", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("=", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("?", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("]", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("[", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError),
        this.unsupported("|", this.newDivisionTextInput, this.newDivisionError, jsonCompanyDivisions.errorMessage.unSupportedCharError)]
    }

    unsupportedCharacters(colNumber): any {
        const title = MyGlobals.newlyAddedDivision;
        const columnNumber = colNumber;
        const textInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        const errorMessage = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/text-input-error/div[1]'));
        const unSupportedChar =
            [this.unsupported("{", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("(", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("}", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported(")", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported(",", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("/", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported(":", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported(";", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported(">", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("<", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("=", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("?", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("]", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("[", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError),
            this.unsupported("|", textInput, errorMessage, jsonCompanyDivisions.errorMessage.unSupportedCharError)]
    }

    unsupportedCharactersMainContact(colNumber): any {
        const title = MyGlobals.newlyAddedDivision;
        const columnNumber = colNumber;
        const textInput = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/div/input'));
        const errorMessage = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[' + columnNumber + ']/div/text-input/text-input-error/div[1]'));
        const unSupportedChar =
            [this.unsupported("{", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("(", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("}", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported(")", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported(",", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("/", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported(":", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported(";", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported(">", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("<", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("=", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("?", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("]", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("[", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError),
            this.unsupported("|", textInput, errorMessage, jsonCompanyDivisions.errorMessage.mailError)]
    }

    //Method to verify the content of division table column headers
    verifyColumnHeaderContent(): any {
        expect(this.divisionNameColumnHeader.getText()).toBe(jsonCompanyDivisions.textLabel.divisionGroup);
        expect(this.divisionCityColumnHeader.getText()).toBe(jsonCompanyDivisions.textLabel.city);
        expect(this.divisionStateColumnHeader.getText()).toBe(jsonCompanyDivisions.textLabel.stateProvince);
        expect(this.divisionMainContactColumnHeader.getText()).toBe(jsonCompanyDivisions.textLabel.mainContact);
    }

    //Method to verify the Corporate Headquarters Divisions/Groups is visible with all its default details and should not clickable
    defaultDivisionDetails(): any {
        browser.actions().mouseMove(this.divisionNameTextHQ).perform();
        expect(this.divisionNameTextHQ.isDisplayed()).toBeTruthy();
        this.retrieveHtmlAttributeValue(this.divisionNameTextHQ, "title", jsonCompanyDivisions.HQDetails.corporateHeadquartersText);
        this.retrieveHtmlAttributeValue(this.cityTextHQ, "title", jsonCompanyDivisions.HQDetails.denver);
        this.retrieveHtmlAttributeValue(this.stateTextHQ, "title", jsonCompanyDivisions.HQDetails.co);
        this.retrieveHtmlAttributeValue(this.mainContactTextHQ, "title", jsonCompanyDivisions.HQDetails.hqEmail);
        expect(this.mailIconCorporateHeadquaters.isDisplayed()).toBeTruthy();
    }

    //Method to verify that upon clicking the Add button, a new row should be added to the bottom of the table with default focus in division field
    ensureDefaultCursorFocusInDivisionOnClickingAdd(): any {
        this.addButton.click();
        expect(this.newlyAddedDivisionName.isPresent()).toBeTruthy().then(() => {
            this.newlyAddedDivisionColumnsBg.each((item) => {
                item.getCssValue("background-color").then((bgColour) => {
                    expect(bgColour).toBe(jsonCompanyDivisions.colorCode.lineItemColorDivisionRGBA)
                })
            })
        })
    }

    //Method to verify that the user is able to delete all the divisions except HQ
    deleteAllDivisions(): any {
        navigationHelper.navigateToCompanySettingsPage();
        browser.sleep(8000);
        this.addButton.click().then(() => {
            this.divisionKebabIcon.each((item) => {
                item.click().then(() => {
                    this.deleteOption.click();
                    browser.sleep(2000);
                });
            });
        })
        expect(this.divisionNameTextHQ.getAttribute("title")).toBe(jsonCompanyDivisions.HQDetails.corporateHeadquartersText);
    }

    //Method to verify the UX of newly added division row
    verifyUXOfNewlyAddedDivisionRow(): any {
        expect(this.mailIconNewDivision.isDisplayed()).toBeTruthy();
        expect(this.divisionKebabIcon.last().isDisplayed()).toBeTruthy();
        this.retrieveHtmlAttributeValue(this.newDivisionTextInput, "placeholder", jsonCompanyDivisions.watermarkText.watermarkName);
        this.retrieveHtmlAttributeValue(this.cityNewDivision, "placeholder", jsonCompanyDivisions.watermarkText.watermarkCity);
        this.retrieveHtmlAttributeValue(this.stateNewDivision, "placeholder", jsonCompanyDivisions.watermarkText.watermarkState);
        this.retrieveHtmlAttributeValue(this.mainContactNewDivision, "placeholder", jsonCompanyDivisions.watermarkText.watermarkContact);
    }

    //Method to verify that division name field should be atleast three characters long
    ensureDivisionNameMustBeAtleast3CharsLong(): any {
        this.newDivisionTextInput.sendKeys(jsonCompanyDivisions.companyDivisionsTextInput.singleCharacter);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        this.borderbottomredcolor(this.newDivisionError);
        common.retrieveErrorString(this.newDivisionError, jsonCompanyDivisions.errorMessage.minLengthError);
    }
}


