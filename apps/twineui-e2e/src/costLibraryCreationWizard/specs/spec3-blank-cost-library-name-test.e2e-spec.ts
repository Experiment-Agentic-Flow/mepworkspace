import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { async } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const jsonCLCreationData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Blank Cost Library name name validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Upon clearing the CL name no error message should be displayed", async () => {
    await costLibraryCreationPage.clearCostLibraryName();
    expect(await costLibraryCreationPage.isNameFieldBorderBottomBlue()).toBe(true);
  });

  it("Test02 - The user should not be allowed to tab out from the CL name field by leaving it blank", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    expect(await costLibraryCreationPage.isNameFieldBorderBottomRed()).toBe(true);
  });

  it("Test03 - The user should be allowed to access other components in the page when there is an error in the cost library name field ", async () => {
    await costLibraryCreationPage.selectWBSChip(0);
    expect(await costLibraryCreationPage.isWBSChipSelectedBlue(0)).toBe(true);
  })

  it("Test04 - Verify the error message thrown for mandatory field", async () => {
    expect(await costLibraryCreationPage.getNameErrorString()).toBe(jsonCommon.errorString.requiredField);
  });

  it("Test05 - Create button should be in the disabled state when there is an error in the CL name field", async () => {
    expect(await costLibraryCreationPage.isCreateButtonEnabledDisable()).toBe(false);
  });

});