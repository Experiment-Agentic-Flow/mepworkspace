import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf} from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();
const jsonItems = require('../../itemsPage/testData/data.json');

describe("More button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.clickAddItemButton();
  });

  afterAll(async () => {

  });

  it("Test01 - On accessing the more button of a newly created row which is not yet saved should display only Delete option", async () => {
    await itemsPage.clickMoreButton(0);
    expect(await itemsPage.getMoreMenuOptions()).not.toContain(jsonItems.dropDownMenu.moreMenuItems[0]);
  });

  it("Test02 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB), protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.TAB));
    await itemsPage.addItem(0);
    await itemsPage.clickMoreButton(0);
    expect(await itemsPage.getMoreMenuOptions()).toEqual(jsonItems.dropDownMenu.moreMenuItems);
  });
});