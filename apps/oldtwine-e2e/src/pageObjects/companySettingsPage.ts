import { element, by, browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { Common } from "../utils/common.util";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();

const jsonCompanySettingsData = require('../testData/companySettingsData.json');
const newDivisionName = common.fnRandomChar();

export class CompanySettings {
    divisionsList = element.all(by.css("input[placeholder='Enter division/group name']"));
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

    //Method to add new division in company settings page
    async addNewDivision(): Promise<any> {
        this.addButton.getText().then((text) => {
            expect(text).toContain(jsonCompanySettingsData.buttonText.add)
        })
        browser.sleep(5000);
        browserWaitHelper.waitForElementToBeClickable(this.addButton);
        this.addButton.click();
        this.newDivisionTextInput.sendKeys(newDivisionName);
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            browserWaitHelper.waitForTextToBePresentInElement(this.divisionsSnackbar, "Division successfully added");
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
        const moreButtonNewDivision =  element(by.xpath('//input[@title="'+title+'"]/ancestor::tr/td[5]/div/div/more-menu/div'))
        const deleteButton = element.all(by.xpath('//input[@title="'+title+'"]/ancestor::tr/td[5]/div/div/more-menu/div/ul/li')).get(1)
        browser.actions().mouseMove(moreButtonNewDivision).perform()
        common.clickOnElement(moreButtonNewDivision);
        common.clickOnElement(deleteButton);
    }
}