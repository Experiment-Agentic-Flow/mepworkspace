import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf, browserWaitUntilInvisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();
const jsonItems = require('../../itemsPage/testData/data.json');

describe("More button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewCLUtil.createNewCL();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem();
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on more button of a newly created item should display both delete and duplicate options", async () => {
    await itemsPage.clickMoreButton(0);
    expect(await itemsPage.getMoreMenuOptions()).toEqual(jsonItems.dropDownMenu.moreMenuItems);
  });
});