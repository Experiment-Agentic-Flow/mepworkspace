import { async } from "q";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { WBSCreationPage } from "../../wbsCreationWizard/pages/wbs-creation.page";
import { SystemLevelTablePage } from "../pages/system-level-table.page";

const wbsCreationPage = new WBSCreationPage();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonSystemLevelTableData = require('../testData/data.json');
const jsonWBSCreationData = require('../../wbsCreationWizard/testData/data.json');

describe("New Table Button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  afterAll(async () => {
    await wbsCreationPage.clickEscButton();
  });

  it("Test01 - Verify the new table button text", async () => {
    expect(await systemLevelTablePage.getNewTableButtonText()).toBe(jsonSystemLevelTableData.expectedText.newTableButtonText);
  });

  it("Test02 - Clicking the new table button should display the WBS option", async () => {
    await systemLevelTablePage.clickNewTableButton();
    expect(await systemLevelTablePage.getNewTableDropDownListItems()).toEqual(jsonSystemLevelTableData.expectedText.newTableDropDownListItems);
  });

  it("Test03 - Clicking the WBS option should take the user to the WBS creation wizard", async () => {
    await systemLevelTablePage.selectWBSFromNewTable();
    expect(await wbsCreationPage.getWizardTitle()).toBe(jsonWBSCreationData.expectedText.wizardTitle);
  });

});