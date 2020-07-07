import { EstimateLandingPage } from "../../estimateLandingPage/pages/estimate-landing-page.page";
import { EstimateCreationPage } from "../pages/estimate-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { DeleteAllEstimatesUtil } from "../../estimateLandingPage/utils/delete-all-estimate-helper.util";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { UnitsTableGlobals } from "../../globals/units-table-globals";
import { async } from "q";
import { browser, protractor } from "protractor";
import { EstimateCreationGlobals } from "../../globals/estimate-creation-global";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { UnitsTablePage } from "../../unitsTable/pages/units-table.page";
import { NavigateToAnyOfTheSLTUtil } from "../../systemLevelTable/utils/navigation-helper.util";

const estimateLandingPage = new EstimateLandingPage();
const estimateCreationPage = new EstimateCreationPage();
const leftNavigationPage = new LeftNavigationPage();
const deleteAllEstimatesUtil = new DeleteAllEstimatesUtil();
const unitsTablePage = new UnitsTablePage();
const systemLevelTablePage = new SystemLevelTablePage();
const navigateToAnyOfTheSLTUtil = new NavigateToAnyOfTheSLTUtil();

const jsonEstimateCreationData = require('../../estimateCreationWizard/testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Units dropdown validations", () => {
  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await navigateToAnyOfTheSLTUtil.navigateToUnitsTable();
    await unitsTablePage.getUnitsList();
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await estimateLandingPage.clickCreateEstimateButton();
  });

  afterAll(async () => {
    await estimateCreationPage.clickEscButton();
    await deleteAllEstimatesUtil.deleteAllExistingEstimates();
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 -  Clicking on units combobox should display the dropbox", async () => {
    await estimateCreationPage.clickUnitsCombobox();
    expect(await estimateCreationPage.isUnitsComboboxListDisplayed()).toBe(true);
  });

  it("Test02 - Make sure that the units listed under units dropdown matches with the units table", async () => {
    expect(await estimateCreationPage.getUnitsDropdownListItems()).toEqual(UnitsTableGlobals.unitsList);
  });

  it("Test03 - The user should be able to change the unit", async () => {
    await estimateCreationPage.assignAnUnit("box");
    expect(await estimateCreationPage.getUnitsDropdownValue()).toBe("box");
  });

  // it("Test04 - Make sure that the units list is filtered based on the input given by the user", async () => {
  //   await estimateCreationPage.clearTheUnitsField();
  //   await browser.driver.switchTo().activeElement().sendKeys(jsonEstimateCreationData.textInput.unitsValidEntry);
  //   expect(await estimateCreationPage.getUnitsDropdownListItems()).toEqual(EstimateCreationGlobals.unitsDropdownListItems);
  // });

  it("Test04 - No matches found error string has to be displayed when the user enters invalid data", async () => {
    await browser.sleep(1000);
    await estimateCreationPage.clearTheUnitsField();
    await browser.driver.switchTo().activeElement().sendKeys(jsonEstimateCreationData.textInput.unitsInValidEntry);
    expect(await estimateCreationPage.getUnitsFieldErrorString()).toBe(jsonEstimateCreationData.errorString.unitsInvalidInput);
  });

  it("Test05 - Create button should be in the disabled state when there is no matches found error string displayed", async () => {
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test06 - Ensure that the create button is enabled once the user rectifies the invalid input error", async () => {
    await estimateCreationPage.clearTheUnitsField();
    expect(await estimateCreationPage.isCreateButtonEnabled()).toBe(true);
  });


});