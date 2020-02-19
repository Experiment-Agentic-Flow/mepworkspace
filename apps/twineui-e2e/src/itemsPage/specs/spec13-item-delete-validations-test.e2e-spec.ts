import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf} from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { browser } from "protractor";

const createNewLibraryUtil = new CreateNewLibraryUtil();
const jsonItems = require('../../itemsPage/testData/data.json');
const itemsPage = new ItemsPage();

describe("Item Delete validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0);
  });

  afterAll(async () => {

  });

  it("Test01 - User should be able to delete a cost category item", async () => {
    await itemsPage.clickMoreDelete(0);
    await waitForTextToBePresentInElement(this.snackbar, jsonItems.expectedText.addSnackBarText);
    await browser.sleep(3000);
    expect(await itemsPage.getListOfItemCodes()).not.toContain(ItemsPageGlobals.itemCode);
  });

});