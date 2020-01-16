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

describe("Default WBS chips validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBSMenu();
    await systemLevelTablePage.retrieveListOfOnlineWBSTables();
    await librariesPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - WBS bounding box has to be populated with all the available online WBS tables", async () => {
    await browser.sleep(3000);
    await costLibraryCreationPage.retrieveListOfWBSChipsAndCompareItWithOnlineWBSTables();
    expect(CLCreationGlobals.wbsChipsList).toEqual(SLTGlobals.onlineWBSTables);
  });

  it("Test02 - By default, all the WBS chips should be in de-selected state", async () => {
     expect(await costLibraryCreationPage.isWBSChipUnSelected()).toBe(true);
  });

  it("Test03 - Verify that the user should be able to select a chip by clicking on a chip and the respective chip should change to display its selected state", async () =>{
    await costLibraryCreationPage.selectWBSChip(0);
    expect(await costLibraryCreationPage.isWBSChipSelectedBlue(0)).toBe(true);
  })

});
