import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { SLTGlobals } from "../../globals/system-level-table-global";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { async, all } from "q";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();
const jsonCLCreationData = require('../testData/data.json');
const systemLevelTablePage = new SystemLevelTablePage();
const jsonCommon = require('../../common/testData/data.json');

describe("WBS chips validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBSMenu();
    await systemLevelTablePage.retrieveListOfOnlineWBSTables();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - Verify that the user should be able to select a chip by clicking on a chip and the respective chip should change to display its selected state", async () =>{
    await costLibraryCreationPage.selectWBSChip(0);
    expect(await costLibraryCreationPage.isWBSChipSelectedBlue(0)).toBe(true);
  })

  it("Test02 - Verify that the user should be able to deselect a chip by clicking on a chip and the respective chip should change to display its selected state", async () =>{
    await costLibraryCreationPage.selectWBSChip(0);
    expect(await costLibraryCreationPage.isWBSChipSelectedBlue(0)).toBe(false);
  })

  it("Test03 - Verify that the user should be able to select all the available WBS chips by clicking on each one of those", async () => {
    expect(await costLibraryCreationPage.eachAndEveryChipShouldBeClickable()).toBe(true);
  })

  it("Test04 - Verify that the user should be able to deselect all the available WBS chips by clicking on each one of the selected chips", async () => {
    expect(await costLibraryCreationPage.eachAndEveryChipShouldBeClickable()).toBe(false);
  })

  

});
