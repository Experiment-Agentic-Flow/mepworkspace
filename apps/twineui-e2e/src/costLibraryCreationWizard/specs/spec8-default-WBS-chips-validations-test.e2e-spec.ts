import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browser } from "protractor";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page"
import { SLTGlobals } from "../../globals/system-level-table-global";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const systemLevelTablePage = new SystemLevelTablePage();

describe("WBS chip - Default validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBSMenu();
    await systemLevelTablePage.retrieveListOfOnlineWBSTables();
    await costLibraryCardsPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - WBS bounding box has to be populated with all the available online WBS tables", async () => {
    await browser.sleep(3000);
    await costLibraryCreationPage.retrieveListOfAvailableWBSChipsAndCompareItWithOnlineWBSTables();
    expect(CLCreationGlobals.availableWBSChipsForSelection).toEqual(SLTGlobals.onlineWBSTables);
  });

  it("Test02 - By default, all the WBS chips should be in de-selected state", async () => {
    expect(await costLibraryCreationPage.isAllTheAvailableWBSChipsIsInDeselectedState()).toBe(true);
  });

});
