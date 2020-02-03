import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";


const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../itemsPage/testData/data.json');

describe("Cost category dropdown field validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewCLUtil.createNewCL();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem();
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking on cost category combobox should display the dropbox", async () => {
    await itemsPage.clickCostCategoryCombobox(0);
    expect(await itemsPage.isCostCategoryComboboxListDisplayed(0)).toBe(true);
  });

});