import { browser, element, by, protractor } from 'protractor';
import { Common } from '../utils/common.util';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";

const jsonCreateNewProjectData = require('../testData/createNewProjectData.json')
const architectsug = jsonCreateNewProjectData.architectdropdownsuggesion;
const common = new Common();
const projectName = common.fnRandomChar();

export class CreateNewProject {
    escButton = element(by.css("body > app-startup > app-root > div > div > div > project-creation > div.cancel-button.cursor-pointer > div"))
    //  element(by.css("div[class='cancel-button cursor-pointer']"));
    page1Header = element(by.id("title1"));
    stepIndicator = element(by.css("div[class='step-indicator center-item']"));
    projectNameInput = element(by.id("name"));
    projectNameLabel = element(by.id("nameLabel"));
    projectNameBorderBottom = element(by.id("nameBar"));
    projectNameError = element(by.id("nameError"));
    browseImageOption = element(by.css("a[class='browse cursor-pointer']"));
    browseImageUpload = element(by.id("file"));
    projectCodeBorderBottom = element(by.id("codeBar"));
    projectCodeInput = element(by.id("code"));
    projectCodeLabel = element(by.id("codeLabel"));
    projectCodeError = element(by.id("codeError"));
    nextButton = element(by.id("nextButton"));
    previousButton = element(by.id("previousButton"));


    ///////////////// Project creation wizard 2////////////////////////////////

    page2Header = element(by.id("title2"));

    ///////////////Project creation wizard 3/////////////////////
    page3Header = element(by.id("title3"));
    locationInput = element(by.id("location"));
    locatonLabel = element(by.id("locationLabel"));
    locationBorderBottom = element(by.id("locationBar"));
    architectInput = element(by.id("architect"));
    architectLabel = element(by.id("architectLabel"));
    architectBorderBottom = element(by.id("architectBar"));
    architectDropDownArrow = element(by.css("#architectBar > div:nth-child(3) > mat-icon > svg"));
    architectDropDownList = element(by.id("architectDropDown"));
    architectDropDownListItems = element.all(by.css("div[id='architectDropDown'] div"));
    architectError = element(by.id("architectError"));
    clientNameInput = element(by.id("clientName"));
    clientNameLabel = element(by.id("clientNameLabel"));
    clientNameBorderBottom = element(by.id("clientNameBar"));
    clientNameDropDownArrow = element(by.css("#clientNameBar > div:nth-child(3) > mat-icon > svg"));
    clientNameDropDownList = element(by.id("clientNameDropDown"));
    clientNameDropDownListItems = element.all(by.css("div[id='clientNameDropDown'] div"));
    clientNameError = element(by.id("clientNameError"));
    clientAddressInput = element(by.id("clientAddress"));
    clientAddressLabel = element(by.id("clientAddressLabel"));
    clientAddressBorderBottom = element(by.id("clientAddressBar"));
    projectSizeInput = element(by.id("size"));
    projectSizeLabel = element(by.id("sizeLabel"));
    projectSizeBorderBottom = element(by.id("sizeBar"));
    projectSizeError = element(by.id("sizeError"));
    createButton = element(by.id("nextButton"));


    compareDropDownItemsWithExpectedList(txtInput, ddls, ddlsitems): any {
        txtInput.sendKeys("ven");
        const architectDropDownItems = new Array();
        expect(ddls.isDisplayed()).toBeTruthy();
        ddlsitems.each((item) => {
            item.getText().then((text) => {
                architectDropDownItems.push(text)
            })
        }).then(function () {
            expect(architectDropDownItems).toEqual(architectsug.expdditems);
        });
        txtInput.sendKeys(protractor.Key.CONTROL, "a", protractor.Key.BACK_SPACE)
    }

    //Method to add new project name dynamically during creation
    async enterDynamicValueIntoProjectNameTextBox(): Promise<any> {
        browser.sleep(4000);
        this.projectNameInput.click();
        this.projectNameInput.sendKeys(projectName);
        await this.projectNameInput.getAttribute("title").then((text) => {
            MyGlobals.newlyAddedProjectName = text;
        })
        return MyGlobals.newlyAddedProjectName;
    }

}