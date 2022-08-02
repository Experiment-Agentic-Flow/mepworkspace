import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { WBSCreationPage } from "../pages/wbs-creation.page";
import { WBSGlobals } from "../../globals/wbs-global";

const systemLevelTablePage = new SystemLevelTablePage();
const wbsCreationPage = new WBSCreationPage();

const jsonWBSCreationData = require('../testData/data.json');

describe("Minus spinner control validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.incrementWBSHierarchyLevels();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - User should be able to decrement the WBS hierarchy levels by clicking on the minus spinner", async () => {
    await wbsCreationPage.decrementWBSHierarchyLevels();
    await wbsCreationPage.getExistingWBSLevelNamesList();
    expect(WBSGlobals.wbsLevelNames.length).toEqual(1);
  });

  it("Test02 - User should not be allowed to decrement the WBS hierarchy levels to a value which is less than 1 by clicking on the minus spinner", async () => {
    await wbsCreationPage.clickMinusSpinner();
    expect(await wbsCreationPage.getWBSHierarchyLevels()).toEqual(1);
  });

  it("Test03 - Ensure that there is at least one WBS level name text input field even when the user tries to decrement the estimate WBS hierarchy levels to a value which is less than 1", async () => {
    await wbsCreationPage.getExistingWBSLevelNamesList();
    expect(WBSGlobals.wbsLevelNames.length).toEqual(1);
  });
});