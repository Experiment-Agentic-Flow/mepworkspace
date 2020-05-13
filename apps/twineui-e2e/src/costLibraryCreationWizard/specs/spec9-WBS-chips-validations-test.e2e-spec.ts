import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page"
import { browser } from "protractor";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const systemLevelTablePage = new SystemLevelTablePage();

describe("WBS chips validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await systemLevelTablePage.expandWBS();
    await systemLevelTablePage.getListOfOnlineWBSTables();
    await costLibraryCardsPage.clickAddCostLibraryButton();
  });

  afterAll(async () => {
    await costLibraryCreationPage.clickEscButton();
  });

  it("Test01 - The user should be able to select a chip by clicking on it and the respective chip should change to display its selected state", async () => {
    await costLibraryCreationPage.selectDeselectAWBSChip(0);
    expect(await costLibraryCreationPage.isSelectedWBSChipBlueInColor(0)).toBe(true);
  });

  it("Test02 - User should still stay in the current page on refreshing the application", async () => {
    await browser.refresh();
    expect(await costLibraryCreationPage.isSelectedWBSChipBlueInColor(0)).toBe(true);
  });

  it("Test03 - The user should be able to deselect a chip by clicking on it and the respective chip should change to display its selected state", async () => {
    await costLibraryCreationPage.selectDeselectAWBSChip(0);
    expect(await costLibraryCreationPage.isDeselectedWBSChipGreyInColor(0)).toBe(true);
  });

  it("Test04 - The user should be able to select all the available WBS chips by clicking on each one of them", async () => {
    expect(await costLibraryCreationPage.eachAndEveryWBSChipShouldBeSelectable()).toBe(true);
  });

  it("Test05 - The user should be able to deselect all the available WBS chips by clicking on each one of the selected chips", async () => {
    expect(await costLibraryCreationPage.eachAndEveryWBSChipShouldBeSelectable()).toBe(false);
  });

});
