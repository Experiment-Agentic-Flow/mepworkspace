import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { async } from "q";
import { WBSCreationPage } from "../pages/wbs-creation.page";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("WBS level name - Duplicate check", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.addALevel();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Duplicate WBS level names not permitted", async () => {
    await wbsCreationPage.editAwbsLevelNameTextInputField(0, jsonWBSCreationData.expectedText.defaultWBSLevelNames[1]);
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(true);
  });

  it("Test02 - Verify the duplicate WBS level name error string", async () => {
    expect(await wbsCreationPage.getWBSLevelNameErrorString(0)).toBe(jsonWBSCreationData.errorString.duplicateWBSLevel);
  });

  it("Test03 - Create button should be in the disabled state when there ia a duplicate WBS level error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test04 - Verify the number of duplicate WBS level errors", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test05 - User should be allowed to decrement the WBS level by clicking on the minus spinner when there is a duplicate WBS level error", async () => {
    await wbsCreationPage.subtractALevel(jsonWBSCreationData.expectedText.defaultWBSLevelNames[1]);
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(0)).toBe(false);
  });

  it("Test06 - Create button should get enabled once the user rectifies the duplicate WBS level error", async() => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(true);
  });

  it("Test07 - Check for level name uniqueness has to be made when the user clicks the plus spinner", async () => {
    await wbsCreationPage.addALevel();
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it("Test08 - Create button should be in the disabled state when there is a duplicate WBS level error", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

  it("Test09 - Verify the number of duplicate WBS level errors", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test10 - User should be allowed to increment the WBS level by clicking on the plus spinner when there is a duplicate WBS level error", async () => {
    await wbsCreationPage.addALevel();
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(1)).toBe(true);
  });

  it("Test11 - Newly added WBS level should not contain any error", async () => {
    expect(await wbsCreationPage.isWBSLevelNameTextInputFieldBorderBottomRed(2)).toBe(false);
  });

  it("Test12 - Verify the number of duplicate WBS level errors", async () => {
    expect(await wbsCreationPage.getWBSLevelNameDuplicateErrorsCount()).toEqual(1);
  });

  it("Test13 - Create button should remain to be in the disabled state", async () => {
    expect(await wbsCreationPage.isCreateButtonEnabled()).toBe(false);
  });

})