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
    await wbsCreationPage.getWBSHierarchyLevels();
    expect(await WBSGlobals.wbsHierarchyLevels).toEqual(1);
  });

  it("Test03 - Previous applicable value has to be restored as the spinner value when the user tries to decrement the WBS hierarchy levels to a value which is less than 1", async () => {
    await wbsCreationPage.getExistingWBSLevelNamesList();
    expect(WBSGlobals.wbsLevelNames.length).toEqual(1);
  });
});