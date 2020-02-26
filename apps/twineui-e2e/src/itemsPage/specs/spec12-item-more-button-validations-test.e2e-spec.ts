import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const jsonItems = require('../../itemsPage/testData/data.json');
const leftNavigationPage = new LeftNavigationPage();

describe("More button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
  });

  it("Test01 - On accessing the more button of a newly created row which is not yet saved should display only Delete option", async () => {
    await itemsPage.clickMoreButton(0);
    expect(await itemsPage.getMoreMenuOptions()).not.toContain(jsonItems.dropDownMenu.moreMenuItems[0]);
  });

  it("Test02 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await itemsPage.clickMoreDelete(0);
    await itemsPage.addItem(0);
    await itemsPage.clickMoreButton(0);
    expect(await itemsPage.getMoreMenuOptions()).toEqual(jsonItems.dropDownMenu.moreMenuItems);
  });
});