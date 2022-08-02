import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { SystemLevelTablePage } from "../pages/system-level-table.page";
import { async } from "q";

const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

describe("Sample WBS fundamental checks", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBS();
  });

  afterEach(async () => {
    await systemLevelTablePage.clickOkButtonOnCantTakeWBSOfflineModal();
    await systemLevelTablePage.clickOkButtonOnCantDeleteWBSModal();
  });

  afterAll(async () => {
    await systemLevelTablePage.collapseWBS();
  });

  it("Test01 - Make sure that the status of the UniFormat WBS is marked online", async () => {
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(jsonCommon.sampleCLAndWBSes.wbses[0])).toBe(true);
  });

  it("Test02 - Make sure that the status of the Masterformat WBS is marked online", async () => {
    expect(await systemLevelTablePage.isStatusOfAWBSOnline(jsonCommon.sampleCLAndWBSes.wbses[1])).toBe(true);
  });

  it("Test03 - Verify the more menu content of UniFormat WBS", async () => {
    await systemLevelTablePage.clickWBSMoreButton(0);
    expect(await systemLevelTablePage.getWBSMoreMenuListItems(0)).toEqual(jsonSystemLevelTableData.wbsMoreMenu.online);
  });

  it("Test04 - Verify the more menu content of MasterFormat WBS", async () => {
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.clickWBSMoreButton(1);
    expect(await systemLevelTablePage.getWBSMoreMenuListItems(1)).toEqual(jsonSystemLevelTableData.wbsMoreMenu.online);
  });

  it("Test05 - User should not be allowed to mark Uniformat WBS offline", async () => {
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(0);
    expect(await systemLevelTablePage.isCantTakeWBSOfflineModalDisplayed()).toBe(true);
  });

  it("Test06 - User should not be allowed to mark MasterFormat WBS offline", async () => {
    await systemLevelTablePage.clickEnableDisableWBSTableSharing(1);
    expect(await systemLevelTablePage.isCantTakeWBSOfflineModalDisplayed()).toBe(true);
  });

  it("Test07 - User should not be allowed to delete Uniformat WBS", async () => {
    await systemLevelTablePage.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(0);
    expect(await systemLevelTablePage.isCantDeleteWBSModalDisplayed()).toBe(true);
  });

  it("Test08 - User should not be allowed to delete MasterFormat WBS", async () => {
    await systemLevelTablePage.pressEnterKeyWhenWBSMoreDeleteHasTabFocus(1);
    expect(await systemLevelTablePage.isCantDeleteWBSModalDisplayed()).toBe(true);
  });

});