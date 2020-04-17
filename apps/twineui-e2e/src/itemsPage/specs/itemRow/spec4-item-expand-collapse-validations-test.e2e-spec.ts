import { loginIfUserIsNotAlreadyLoggedIn } from "../../../common/utils/login-helper.util";
import { ItemsPage } from "../../pages/items-page.page";
import { CreateNewLibraryUtil } from "../../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { LeftNavigationPage } from "../../../leftNavigationPanel/pages/left-navigation.page";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const leftNavigationPage = new LeftNavigationPage();

describe("Item expand/collapse validation", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.addItem(0);
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - Verify that the added item row is in the expanded state by default", async () => {
    expect(await itemsPage.isItemRowExpanded(0)).toBe(true);
  });

  it("Test02 - User should be able to collapse the item row by clicking on the expand icon", async () => {
    await itemsPage.clickExpandCollapseIcon(0);
    expect(await itemsPage.isItemRowExpanded(0)).toBe(false);
  });

  it("Test03 - User should be able to expand the item row by clicking on the collapse icon", async () => {
    await itemsPage.clickExpandCollapseIcon(0);
    expect(await itemsPage.isCostTypeTabDisplayed()).toBe(true);
  });

});