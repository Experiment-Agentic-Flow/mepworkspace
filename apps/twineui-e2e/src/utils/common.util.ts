import { browser, ElementFinder, element, by, protractor } from 'protractor';
import * as moment from 'moment'
import { BrowserWaitHelper } from './browserWaitHelper.util';
import { MyGlobals } from '../../../../apps/twineui-e2e/globals';

let myGlobals = new MyGlobals();
const browserWaitHelper = new BrowserWaitHelper();

const jsonCommonData = require('../testData/commonData.json')
const firefoxSupport = require('../../../../node_modules/protractor-firefox-support/support.js')

export class Common {

    //Method to revert back the values of global properties to its default value
    public Init(): any {
        myGlobals = new MyGlobals();
    }

    // Method to click an element
    clickOnElement(ele): any {
        ele.click();
    }

    //Method to scroll down based on coordinates
    pageScrollDown(x, y) {
        browser.executeScript('window.scrollTo(' + x + ',' + y + ')');
    }

    //Method to scroll down
    pageScrollBottom() {
        browser.executeScript('window.scrollTo(0,document.documentElement.scrollHeight)');
    }

    //Method to scroll up
    pageScrollTop() {
        browser.executeScript('window.scrollTo(document.documentElement.scrollHeight,0)');
    }

    // Method to retrieve the default order of the list 
    retrieveDefaultOrder(listItems): any {
        listItems.each(function (item) {
            browser.actions().mouseMove(item).perform()
            item.getText().then(function (txt) {
                if (moment(txt, "MMM DD YYYY hh:mm a", true).isValid()) {
                    const convertedDate = moment(txt, "MMM DD YYYY hh:mm a").format("MM DD YYYY HH:mm")
                    myGlobals.defaultorder.push(convertedDate);
                }
                else {
                    const convertedText = txt.toUpperCase().split("_")
                    myGlobals.defaultorder.push(convertedText);
                }
            })
            return myGlobals.defaultorder
        })
    }

    // Method to sort the list in ascending order
    sortAsc(listItems): any {
        listItems.each(function (item) {
            browser.actions().mouseMove(item).perform()
            item.getText().then(function (txt) {
                if (moment(txt, "MMM DD YYYY hh:mm a", true).isValid()) {
                    const convertedDate = moment(txt, "MMM DD YYYY hh:mm a").format("MM DD YYYY HH:mm")
                    myGlobals.retrievedOrderAscending.push(convertedDate);
                }
                else {
                    const convertedText = txt.toUpperCase().split("_")
                    myGlobals.retrievedOrderAscending.push(convertedText);
                }
            })
            return myGlobals.retrievedOrderAscending
        }).then(() => {
            myGlobals.sortedasc = myGlobals.defaultorder.sort()
            return myGlobals.sortedasc
        }).then(() => {
            expect(myGlobals.retrievedOrderAscending).toEqual(myGlobals.sortedasc)
        })
    }

    //Method to sort the list in descending order
    sortDsc(listItems): any {
        listItems.each(function (item) {
            browser.actions().mouseMove(item).perform()
            item.getText().then(function (txt) {
                if (moment(txt, "MMM DD YYYY hh:mm a", true).isValid()) {
                    const convertedDate = moment(txt, "MMM DD YYYY hh:mm a").format("MM DD YYYY HH:mm")
                    myGlobals.retrievedOrderDescending.push(convertedDate);
                }
                else {
                    const convertedText = txt.toUpperCase().split("_")
                    myGlobals.retrievedOrderDescending.push(convertedText);
                }
            })
            return myGlobals.retrievedOrderDescending
        }).then(() => {
            myGlobals.sorteddsc = myGlobals.defaultorder.reverse()
            return myGlobals.sorteddsc
        }).then(() => {
            expect(myGlobals.retrievedOrderDescending).toEqual(myGlobals.sorteddsc)
        })
    }

    //Method to sort list in ascending or descending order based on the requirement
    sortTable(listItems, header, sortorder?: string): void {
        if (sortorder === "asc") {
            this.retrieveDefaultOrder(listItems);
            this.clickOnElement(header);
            this.sortAsc(listItems);
        }
        else if (sortorder === "des") {
            this.retrieveDefaultOrder(listItems);
            this.clickOnElement(header);
            this.clickOnElement(header);
            this.sortAsc(listItems);
            this.clickOnElement(header);
            this.sortDsc(listItems);
        }
        else {
            this.retrieveDefaultOrder(listItems);
            this.clickOnElement(header);
            this.sortAsc(listItems);
        }
    }

    //Method to hover the mouse pointer over an element
    mouseMove(ele): void {
        browser.getCapabilities().then((capabilities) => {
            const browserName = capabilities.get('browserName');
            if (browserName === 'firefox') {
                ele.getLocation().then((location) => {
                    browser.executeScript(firefoxSupport.mouseMove, { x: location.x, y: location.y })
                })
            } else {
                browser.actions().mouseMove(ele).perform();
            }
        })
    }

    mouseDown(ele): void {
        browser.getCapabilities().then((capabilities) => {
            const browserName = capabilities.get('browserName');
            if (browserName === 'firefox') {
                browser.executeScript(firefoxSupport.mouseDown, { elementSelector: ele })
            } else {
                browser.actions().mouseDown(ele).perform();
            }
        })
    }

    mouseUp(ele): void {
        browser.getCapabilities().then((capabilities) => {
            const browserName = capabilities.get('browserName');
            if (browserName === 'firefox') {
                ele.getLocation().then((location) => {
                    browser.executeScript(firefoxSupport.mouseUp, { x: location.x, y: location.y })
                })
            } else {
                browser.actions().mouseUp(ele).perform();
            }
        })
    }

    doubleClick(selector, ele): void {
        this.mouseDown(selector);
        this.mouseUp(ele);
        browser.sleep(1000);
        this.mouseMove(ele);
        this.clickOnElement(ele);
    }

    //Method to verify the colour of left menu icon in selected/de-selected state
    verifyMenuIconColourInSelectedUnselectedState(menuIcon, expectedIconColour): void {
        menuIcon.getCssValue("color").then((colour) => {
            expect(colour).toBe(expectedIconColour);
        });
    }

    //Method to verify the UX of left menu items
    verifyUXOfLeftMenuItems(menuItem, menuIcon, expectedHeaderText, expectedIconColour): void {
        expect(menuItem.getText()).toBe(expectedHeaderText);
        this.verifyMenuIconColourInSelectedUnselectedState(menuIcon, expectedIconColour);
    }

    //Method to verify the selected left menu item border colour
    verifySelectedMenuItemBorderColour(menuIcon, expectedBorderColour): void {
        menuIcon.getCssValue("border-left").then((borderLeft) => {
            expect(borderLeft).toContain(expectedBorderColour);
        });
    }

    //Method to check whether that every drop down list item is clickable or not
    validateAccessibilityOfDropDownListItems(comboBox, dropDownListItems): void {
        this.clickOnElement(comboBox);
        dropDownListItems.each((item) => {
            this.mouseMove(item);
            item.getText().then((itemToBeSelected) => {
                item.click().then(() => {
                    browser.sleep(2000)
                    comboBox.getText().then((selectedItem) => {
                        expect(selectedItem).toBe(itemToBeSelected)
                        comboBox.click();
                    })
                })
            })
        })
        this.clickOnElement(comboBox);
    }

    //Method to generate dynamic input
    fnRandomChar(): any {
        const min = 65;
        const max = 90;
        const a1 = Math.floor(Math.random() * (max - min + 1) + min);
        const a2 = Math.floor(Math.random() * (max - min + 1) + min);
        const a3 = Math.floor(Math.random() * (max - min + 1) + min);
        const a4 = Math.floor(Math.random() * (max - min + 1) + min);
        return String.fromCharCode(a1, a2, a3, a4);
    };

    //Pressing enter/space-bar key when a combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open
    validateKeyboardAccessibilityOfComboBox(previousFocusableElement, key, dropDownList): void {
        previousFocusableElement.sendKeys(protractor.Key.TAB)
        browser.driver.switchTo().activeElement().sendKeys(key);
        browserWaitHelper.waitForElement(dropDownList);
        browser.driver.switchTo().activeElement().sendKeys(key);
        browserWaitHelper.waitForInvisibilityOfElement(dropDownList);
    }

    //Clicking on a combo-box should open the drop down list if it is closed and close the drop down list if it is open
    clickOnComboBoxToOpenOrCloseDropDownList(comboBox, dropDownList): void {
        this.clickOnElement(comboBox);
        browserWaitHelper.waitForElement(dropDownList);
        browser.driver.switchTo().activeElement().click();
        browserWaitHelper.waitForInvisibilityOfElement(dropDownList);
    }

    //Click away from the drop down list to close the drop down list
    clickAwayFromDropDownListtoCloseDropDownlist(comboBox, dropDownList, pageHeader): void {
        this.clickOnElement(comboBox);
        browserWaitHelper.waitForElement(dropDownList);
        this.clickOnElement(pageHeader);
        browserWaitHelper.waitForInvisibilityOfElement(dropDownList);
    }

    //Method to ensure that the user is able to navigate through the drop down list items using keyboard arrow keys
    accessingDropDownListItemsUsingArrowKeys(comboBox, dropDownListItems): void {
        this.clickOnElement(comboBox);
        dropDownListItems.count().then((count) => {
            for (let i = 1; i <= count + 1; i++) {
                if (i === count + 1) {
                    break;
                }
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN);
            }
            for (let i = 1; i <= count + 1; i++) {
                if (i === count + 1) {
                    break;
                }
                browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_UP);
            }
        })
    }

    //Method to retrieve background color/Color of an element and compare it with expected
    retrieveColor(ele, cssAttribute, expectedRgb, expectedRgba): void {
        ele.getCssValue(cssAttribute).then((value) => {
            if (value === expectedRgb) {
                expect(value).toContain(expectedRgb)
            }
            else if (value === expectedRgba) {
                expect(value).toContain(expectedRgba)
            }
            else {
                for (let i = 0; i < value.length; i++) {
                    if (value[i] === expectedRgb) {
                        expect(value).toContain(expectedRgb)
                    } else if (value[i] === expectedRgba) {
                        expect(value).toContain(expectedRgba)
                    }
                }
            }
        })
    }

    //Method to trim the leading and trailing spaces from the retrieved string and compare it with expected
    retrieveStringAndCompareItWithExpected(ele, expectedString): any {
        ele.getText().then((text) => {
            const retrievedText = text;
            const trimmedText = retrievedText.trim();
            expect(trimmedText).toBe(expectedString);
        })
    }

    //Method to retrieve string using gettext
    retrieveString(ele, expectedString): any {
        ele.getText().then((text) => {
            const retrievedText = text;
            expect(retrievedText).toContain(expectedString);
        })
    }

    //Method to verify that the primary button has both default state and selected state
    verifyPrimaryButtonUXInDefaultAndSelectedState(primaryButton, cssAttribute, defaultStateRgb, defaultStateRgba, selectedStateRgb, selectedStateRgba): void {
        this.retrieveColor(primaryButton, cssAttribute, defaultStateRgb, defaultStateRgba);
        this.clickOnElement(primaryButton);
        this.retrieveColor(primaryButton, cssAttribute, selectedStateRgb, selectedStateRgba);
    }

    //Method to clear the text from text field
    deleteText(ele): any {
        ele.sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    }

    //Method to clear text using keyboard action
    clearTextUsingBackspace(ele, charCount): void {
        ele.click();
        for (let i = charCount; i > 0; i--) {
            ele.sendKeys(protractor.Key.BACK_SPACE);
        }
    }

    //Method to verify the text field's border bottom colour in edit state
    borderBottomBlue(ele): any {
        this.retrieveColor(ele, "border-bottom-color", jsonCommonData.borderBottomRgb.blueBorderBottom, jsonCommonData.borderBottomRgba.blueBorderBottom);
    }

    //Method to verify the text field's border bottom colour in error state
    borderBottomRed(ele): any {
        this.retrieveColor(ele, "border-bottom-color", jsonCommonData.borderBottomRgb.redBorderBottom, jsonCommonData.borderBottomRgba.redBorderBottom);
    }

    //Method to verify the text field's border bottom colour in default state
    borderBottomWhite(ele): any {
        this.retrieveColor(ele, "border-bottom-color", jsonCommonData.borderBottomRgb.whiteBorderBottom, jsonCommonData.borderBottomRgba.whiteBorderBottom);
    }

    //Method to verify the text field's border bottom colour in default state(Grey)
    borderBottomGrey(ele): any {
        this.retrieveColor(ele, "border-bottom-color", jsonCommonData.borderBottomRgb.greyBorderBottom, jsonCommonData.borderBottomRgba.greyBorderBottom);
    }

    //Method to make sure that the text field allows supported special characters     //textFieldShouldAcceptSupportedCharacters
    supportedCharacters(ele, input, borderBottomBlue): any {
        ele.sendKeys(input);
        expect(ele.getAttribute("title")).toBe(input);
        expect(borderBottomBlue.getCssValue("border-bottom")).toContain("3px solid rgb(0, 154, 217)");
        ele.sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE);
    }

    //Method to make sure that the text field doesn't allows unsupported special characters     //textFieldShouldNotAcceptUnsupportedCharacters
    textFieldShouldNotAcceptUnsupportedCharacters(ele, input, borderBottomRed): any {
        ele.sendKeys(input);
        expect(ele.getAttribute("title")).toBe(input);
        expect(borderBottomRed.getCssValue("border-bottom")).toContain("3px solid rgb(231, 43, 45)");
    }

    //Method to retrieve error string
    retrieveErrorString(ele, expectedErrorString): any {
        ele.getText().then((text) => {
            const trimmedText = text.trim();
            expect(trimmedText).toBe(expectedErrorString);
        })
    }

    //Method to upload a file
    fileUpLoad(location, ele): any {
        const path = require('path');
        const fileToUpload = location;
        const absolutePath = path.resolve(__dirname, fileToUpload);
        ele.sendKeys(absolutePath);
    }

    // Method to clear the field and sends input
    clearTextFieldAndInputText(ele, textInput): any {
        ele.click();
        ele.clear();
        ele.sendKeys(textInput);
    }

    //Method to compare drop down items with the expected list
    compareDropDownMenuItemsWithExpectedListItems(dropDownButton, dropDownMenu, listItems, expDropDownItems): any {
        const ddItems = new Array();
        dropDownButton.click();
        dropDownMenu.isPresent();
        listItems.each((item) => {
            this.mouseMove(item);
            item.getText().then((text) => {
                ddItems.push(text)
            })
        }).then(function () {
            expect(ddItems).toEqual(expDropDownItems)
        });
        dropDownButton.click();
    }

    //Method to retrieve count
    async retrieveCount(ele): Promise<number> {
        await ele.count().then((count) => {
            MyGlobals.retrievedCount = count;
        })
        return MyGlobals.retrievedCount;
    }

    //Method to retrieve current system time
    retrieveCurrentSystemDate(): any {
        const today = new Date(),
            currentSystemTime = today.getMonth() + 1 + ' ' + today.getDate() + ' ' + today.getFullYear() + ' ' + today.getHours() + ':' + today.getMinutes();
        MyGlobals.retrievedSystemTime = moment(currentSystemTime, "M D YYYY hh:mm").format("MMM DD YYYY hh:mm A");
        return MyGlobals.retrievedSystemTime;
    }

    //Method to subtract a minute from system time
    retrieveCurrentSysDateAndSubtractOneMinuteFromIt(): any {
        const today = new Date(),
            currentSystemTime = today.getMonth() + 1 + ' ' + today.getDate() + ' ' + today.getFullYear() + ' ' + today.getHours() + ':' + today.getMinutes();
        const subtractedTime = moment(currentSystemTime, "M D YYYY hh:mm").subtract(1, 'minutes');
        MyGlobals.subtractedSysTime = moment(subtractedTime, "M D YYYY hh:mm").format("MMM DD YYYY hh:mm A");
        return MyGlobals.subtractedSysTime;
    }

    //Method to add a minute to the system time
    retrieveCurrentSysDateAndAddAMinuteToIt(): any {
        const today = new Date(),
            currentSystemTime = today.getMonth() + 1 + ' ' + today.getDate() + ' ' + today.getFullYear() + ' ' + today.getHours() + ':' + today.getMinutes();
        const addedTime = moment(currentSystemTime, "M D YYYY hh:mm").add(1, 'minutes');
        MyGlobals.addedSysTime = moment(addedTime, "M D YYYY hh:mm").format("MMM DD YYYY hh:mm A");
        return MyGlobals.addedSysTime;
    }

    //Method to verify the UX of table columns
    verifyUXOfTableColumns(columnHeader, expectedColumnText): void {
        expect(columnHeader.isDisplayed()).toBeTruthy();
        expect(columnHeader.getText()).toBe(expectedColumnText);
    }

    //Method to verify the modified date recorded in the layout
    verifyRecordedModifiedDate(modifiedDateList): any {
        modifiedDateList.getText().then((recordedDate) => {
            const result = moment(recordedDate, "MMM DD YYYY hh:mm A").isBetween(moment(MyGlobals.subtractedSysTime, "MMM DD YYYY hh:mm A"), moment(MyGlobals.addedSysTime, "MMM DD YYYY hh:mm A"))
            expect(result).toBeTruthy();
        })
    }

    //Method to retrieve element attribute's value and compare it with expected
    retrieveElementAttributeValueAndCompareItWithExpected(ele, attributeName, expectedValue): any {
        expect(ele.getAttribute(attributeName)).toBe(expectedValue);
    }

    //Method to make sure that keystroke is stopped on reaching the maxlength + 1
    ensureKeystrokeStopsOnReachingMaxLengthPlus1(textInputField, textInputBorderBottom, fieldError, expectedErrString, attributeName, maxLengthPlus1Value: number): void {
        this.clearTextUsingBackspace(textInputField, maxLengthPlus1Value);
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.textBoxInput.input256Characters);
        this.borderBottomRed(textInputBorderBottom);
        browserWaitHelper.waitForTextToBePresentInElement(fieldError, expectedErrString);
        textInputField.getAttribute(attributeName).then((retrievedValue) => {
            const len = retrievedValue.length;
            expect(len).toEqual(maxLengthPlus1Value);
        });
    }

    //Method to make sure that min length error message is displayed under text input field on focus out
    ensureMinLengthErrMessageIsDisplayedOnFocusOut(textInputField, textInputBorderBottom, fieldDataError): void {
        textInputField.sendKeys(jsonCommonData.textBoxInput.singleChar);
        this.borderBottomBlue(textInputBorderBottom);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        this.borderBottomRed(textInputBorderBottom);
        this.retrieveErrorString(fieldDataError, jsonCommonData.errorString.minLength3Char);
    }

    //Method to make sure that min length error message disappears on entering the third character
    ensureMinLengthErrorMessageDisappearsOnEnteringTheThirdCharacter(textInputField, textInputBorderBottom): void {
        textInputField.sendKeys(jsonCommonData.textBoxInput.singleChar);
        this.borderBottomBlue(textInputBorderBottom);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        this.borderBottomBlue(textInputBorderBottom);
    }

    //Method to verify the UX of Confirm Delete/Remove modal
    verifyUXOfConfirmDeleteModal(moreMenuItem, modal, modalHeader, expectedModalHeaderText, deleteTextInputBorderBottom, modalDescription, expectedModalDescription, typeDeleteLabel, expectedTypeDeleteLabel, deleteButton, cancelButton): void {
        moreMenuItem.click();
        expect(modal.isDisplayed()).toBeTruthy();
        this.borderBottomBlue(deleteTextInputBorderBottom);
        expect(modalHeader.getText()).toBe(expectedModalHeaderText);
        expect(modalDescription.getText()).toBe(expectedModalDescription);
        expect(typeDeleteLabel.getText()).toBe(expectedTypeDeleteLabel);
        expect(deleteButton.isEnabled()).toBeFalsy();
        expect(cancelButton.isEnabled()).toBeTruthy();
    }

    //Method to verify that the delete button(confirmation dialog box) is enabled only upon entering the valid text
    verifyDeleteIsEnabledOnlyUponEnteringValidText(moreButton, moreMenuItem, deleteButton, cancelButton, inputText, booleanValue): void {
        moreButton.click();
        moreMenuItem.click();
        browser.driver.switchTo().activeElement().sendKeys(inputText);
        expect(deleteButton.isEnabled()).toBe(booleanValue);
        cancelButton.click();
    }

    //Method to delete a cost library, WBS item
    deleteAWBSItemOrACostLibrary(moreButton, moreMenu, moreMenuItem, deleteButton, snackbar, expectedSnackbarContent): void {
        moreButton.click();
        expect(moreMenu.isDisplayed()).toBeTruthy();
        moreMenuItem.click();
        browser.driver.switchTo().activeElement().sendKeys(jsonCommonData.modalInputText.deleteLowercase);
        deleteButton.click();
        expect(snackbar.isDisplayed()).toBeTruthy();
        expect(snackbar.getText()).toBe(expectedSnackbarContent);
    }
}