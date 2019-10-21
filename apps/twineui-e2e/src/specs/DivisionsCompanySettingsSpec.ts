import { browser, protractor } from 'protractor';
import { CompanyDivisions } from '../pageObjects/divisionsCompanysettingsPage';
import { Common } from "../utils/common.util";
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage';
import { UsersPage } from '../pageObjects/usersPage';

const common = new Common();
const companyDivisions = new CompanyDivisions();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const loginPage = new LoginPage();
const params = browser.params;
const dashboardPage = new DashboardPage();
const usersPage = new UsersPage();


const jsonCompanyDivisions = require('../testData/divisionsCompanySettingsData.json');


describe('Verify Company Divisions/Groups in company settings page', () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    });

    it("User should be able to navigate to admin portal from dashboard page", () => {
        navigationHelper.navigateToAdminPortal();
    });

    it("User should be able to navigate to company settings page from admin portal", () => {
        navigationHelper.navigateToCompanySettingsPage();
    });

    it('Verify that the Company Divisions/Groups header is displayed', () => {
        expect(companyDivisions.companyDivisionsGroupsHeader.getText()).toBe(jsonCompanyDivisions.textLabel.companyDivisionsGroups);
    });

    it('Verify that the Company Divisions/Groups ADD button is visible', () => {
        expect(companyDivisions.addButton.isDisplayed()).toBeTruthy();
        expect(companyDivisions.addButton.getText()).toContain(jsonCompanyDivisions.buttonText.add);
    });

    it('Verify the content of Company Divisions/Groups table column headers', () => {
        companyDivisions.verifyColumnHeaderContent();
    });

    it('Verify the details of default division Corporate Headquarters', () => {
        companyDivisions.defaultDivisionDetails();
    });

    it('On clicking the Add button, a new row should be added to the bottom of the table with default focus in division field', () => {
        companyDivisions.ensureDefaultCursorFocusInDivisionOnClickingAdd();
        common.borderBottomBlue(companyDivisions.newlyAddedDivisionName);
    });

    it('Verify the UX of newly added division row', () => {
        companyDivisions.verifyUXOfNewlyAddedDivisionRow();
    });

    it('User should not be able to add another new row without entering value in the mandatory field of an existing newly added row', () => {
        browser.actions().mouseMove(companyDivisions.addButton).click().perform();
        browser.actions().mouseMove(companyDivisions.newDivisionError).perform();
        common.retrieveErrorString(companyDivisions.newDivisionError, jsonCompanyDivisions.errorMessage.mandatoryFieldError);
    });

    it('User should not be allowed to shift focus to the next clickable field without entering value in the mandatory field', async () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        companyDivisions.borderBottomRedColor(companyDivisions.newDivisionError);
        common.retrieveErrorString(companyDivisions.newDivisionError, jsonCompanyDivisions.errorMessage.mandatoryFieldError);
    });

    it('Verify that division name field should be atleast three characters long', async () => {
        companyDivisions.ensureDivisionNameMustBeAtleast3CharsLong();
        companyDivisions.newDivisionTextInput.clear();
    });

    it('Verify that error message is displayed when the user enters an unsupported special character in division name field', () => {
        companyDivisions.unsupportedCharName();
    });

    it('Division name should not accept more than 100 characters', () => {
        common.clearTextFieldAndInputText(companyDivisions.newDivisionTextInput, jsonCompanyDivisions.companyDivisionsTextInput.hundredAndOneCharacters);
        companyDivisions.borderBottomRedColor(companyDivisions.newDivisionError)
        common.retrieveErrorString(companyDivisions.newDivisionError, jsonCompanyDivisions.errorMessage.maxLengthError);
    });

    it('Verify that the division name does not accept duplicate values', () => {
        common.clearTextFieldAndInputText(companyDivisions.newDivisionTextInput, jsonCompanyDivisions.HQDetails.corporateHeadquartersText);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        companyDivisions.borderBottomRedColor(companyDivisions.newDivisionError);
        common.retrieveErrorString(companyDivisions.newDivisionError, jsonCompanyDivisions.errorMessage.duplicationError);
    });

    it('Verify that the lengthy division/group name gets truncated with ellipsis', () => {
        companyDivisions.newDivisionTextInput.clear();
        expect(companyDivisions.newDivisionTextInput.getCssValue("text-overflow")).toBe(jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    });

    it('Verify that the division name accepts allowed special characters', () => {
        common.clearTextFieldAndInputText(companyDivisions.newDivisionTextInput, jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);
        common.borderBottomBlue(companyDivisions.newlyAddedDivisionName);
    });

    it('User should be able to create new division', () => {
        companyDivisions.newDivisionTextInput.clear();
        companyDivisions.addNewDivision();
    });

    it('Verify that tooltip is displayed for division name on hover', () => {
        companyDivisions.verifyTooltip();
    });

    it('Verify that when the user shifts focus to city field, It should change to display its edit status', () => {
        companyDivisions.blueBorderBottomCityStateMainContact(2);
    });

    it('Verify that city field should accept alphanumeric characters', () => {
        companyDivisions.cityStateMainContactShouldAcceptAlphanumericCharacters(2, jsonCompanyDivisions.companyDivisionsTextInput.alphaNumeric, jsonCompanyDivisions.snackBar.divisionUpdatedSnackBar);
    });

    it('Division city should not accept more than 100 characters', () => {
        companyDivisions.validateMaxLengthForCityStateMainContact(2, jsonCompanyDivisions.companyDivisionsTextInput.hundredAndOneCharacters, jsonCompanyDivisions.errorMessage.maxLengthError);
    });

    it('Verify that error message is displayed when the user enters an unsupported special character in division city field', () => {
        companyDivisions.unsupportedCharacters(2);
    });

    it('Verify that the lengthy city name gets truncated with ellipsis', () => {
        companyDivisions.ensureLengthyCityStateMainContactNameTruncates(2, jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    });

    it('Verify that the city field accepts allowed special characters', () => {
        companyDivisions.cityStateMainContactShouldAcceptAllowedSplChar(2, jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);

    });

    it('Verify that tooltip is displayed for city name on hover', () => {
        companyDivisions.validateTooltipForCityStateMainContact(2, jsonCompanyDivisions.companyDivisionsTextInput.cityName);
    });

    it('Upon adding the city name and hitting tab, Snackbar should be displayed stating "Division successfully updated"', () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        browserWaitHelper.waitForTextToBePresentInElement(companyDivisions.divisionsSnackbar, jsonCompanyDivisions.snackBar.divisionUpdatedSnackBar)
    });

    it('Verify that when the user shifts focus to state field, It should change to display its edit status', () => {
        companyDivisions.blueBorderBottomCityStateMainContact(3);
    });

    it('Verify that state field should accept alphanumeric characters', () => {
        companyDivisions.cityStateMainContactShouldAcceptAlphanumericCharacters(3, jsonCompanyDivisions.companyDivisionsTextInput.alphaNumeric, jsonCompanyDivisions.snackBar.divisionUpdatedSnackBar);
    });

    it('Division state should not accept more than 100 characters', () => {
        companyDivisions.validateMaxLengthForCityStateMainContact(3, jsonCompanyDivisions.companyDivisionsTextInput.hundredAndOneCharacters, jsonCompanyDivisions.errorMessage.maxLengthError);
    });

    it('Verify that error message is displayed when the user enters an unsupported special character in division state field', () => {
        companyDivisions.unsupportedCharacters(3);
    });

    it('Verify that the lengthy division/group state gets truncated with ellipsis', () => {
        companyDivisions.ensureLengthyCityStateMainContactNameTruncates(3, jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    });

    it('Verify that the division state accepts allowed special characters', () => {
        companyDivisions.cityStateMainContactShouldAcceptAllowedSplChar(3, jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);
    });

    it('Verify that tooltip is displayed for state name on hover', () => {
        companyDivisions.validateTooltipForCityStateMainContact(3, jsonCompanyDivisions.companyDivisionsTextInput.stateName);
    });

    it('Upon adding the state name and hitting tab, Snackbar should be displayed stating "Division successfully updated"', () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        expect(companyDivisions.divisionsSnackbar.getText()).toBe(jsonCompanyDivisions.snackBar.divisionUpdatedSnackBar);
    });

    it('Verify that when the user shifts focus to main contact field, It should change to display its edit status', () => {
        companyDivisions.blueBorderBottomCityStateMainContact(4);
    });

    it('Verify that main contact field should accept alphanumeric characters', () => {
        companyDivisions.cityStateMainContactShouldAcceptAlphanumericCharacters(4, jsonCompanyDivisions.companyDivisionsTextInput.alphaNumeric, jsonCompanyDivisions.snackBar.divisionUpdatedSnackBar);
    });

    it('Division main contact should not accept more than 100 characters', () => {
        companyDivisions.validateMaxLengthForCityStateMainContact(4, jsonCompanyDivisions.companyDivisionsTextInput.hundredAndOneCharacters, jsonCompanyDivisions.errorMessage.maxLengthError);
    });

    it('Verify that error message is displayed when the user enters an unsupported special character in division main contact field', () => {
        companyDivisions.unsupportedCharactersMainContact(4);
    });

    it('Verify that the lengthy division/group main contact gets truncated with ellipsis', () => {
        companyDivisions.ensureLengthyCityStateMainContactNameTruncates(4, jsonCompanyDivisions.companyDivisionsTextInput.ellipSis);
    });

    it('Verify that the division main contact accepts allowed special characters', () => {
        companyDivisions.cityStateMainContactShouldAcceptAllowedSplChar(4, jsonCompanyDivisions.companyDivisionsTextInput.acceptedSplCharacters);
    });

    it('Verify that tooltip is displayed for main contact name on hover', () => {
        companyDivisions.validateTooltipForCityStateMainContact(4, jsonCompanyDivisions.companyDivisionsTextInput.emailName);
    });

    it('Upon adding the main contact mail id and hitting tab, Snackbar should be displayed stating "Division successfully updated"', () => {
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB)
        expect(companyDivisions.divisionsSnackbar.getText()).toBe(jsonCompanyDivisions.snackBar.divisionUpdatedSnackBar);
        browser.navigate().refresh();
    });

    it('Newly added division row should only have delete option and user should be able to delete it', () => {
        companyDivisions.clickOnAddButton();
        companyDivisions.divisionKebabIcon.last().click();
        expect(companyDivisions.deleteOptionNewDivisionText.getAttribute("title")).toBe(jsonCompanyDivisions.kebabOptions.deleteText);
        companyDivisions.deleteOptionNewDivision.click();
    });

    it('Verify that the newly added division has both delete and duplicate option', () => {
        companyDivisions.ensurePresenceOfDeleteAndDuplicateOption();
    });

    it('Verify that newly added division is displayed in the division drop down(Users page) and user should be able to select it', () => {
        usersPage.selectNewlyAddedDivision();
    });

    it('Verify that the user should be able to create a duplicate of an existing division', () => {
        navigationHelper.navigateToCompanySettingsPage();
        companyDivisions.createDuplicateOfAnExistingDivision();
    });

    it('Verify that newly added division is duplicated and it is displayed in the division drop down(Users page) and user should be able to select it', () => {
        companyDivisions.selectCopyOfNewlyAddedDivision();
    });

    it('Verify that the user is able to undo duplicated division', () => {
        navigationHelper.navigateToCompanySettingsPage();
        companyDivisions.createDuplicateOfAnExistingCopyOfNewlyAddedDivision();
        companyDivisions.verifyUndoDuplicate();
    });

    it('Verify that the user is able to delete an existing copy of newly added division', () => {
        companyDivisions.createDuplicateOfAnExistingCopyOfNewlyAddedDivision();
        companyDivisions.deleteExistingCopyOfNewlyAddedDivision();
    });

    it('Verify that the user is able to delete an existing division', () => {
        companyDivisions.deleteExistingDivision();
    });

    it('Verify that the deleted division gets displayed once the user selects undo from the snackbar', () => {
        companyDivisions.verifyUndoDelete();
    });

    it('Verify that the user is able to delete an existing division', () => {
        companyDivisions.deleteExistingDivision();
    });

    it('Verify that division drop down list does not contain deleted division', () => {
        navigationHelper.navigateToUsersPage();
        usersPage.verifyDeletedDivisionIsNotDispalyedInDivisionDropDownList();
        companyDivisions.verifyDeletedCopyOfNewlyAddedDivisionIsNotDispalyedInDivisionDropDownList();
    })

    it('Verify that user should be able to delete all the divisions expect Corporate headquarters', () => {
        companyDivisions.deleteAllDivisions();
    });

})




