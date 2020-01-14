import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { browser, protractor } from "protractor";
import { CreateNewCLUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../pages/items.page";

const createNewCLUtil = new CreateNewCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

describe("Add item button validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
  });

  beforeEach(async () => {
    await createNewCLUtil.createNewCL();
  });

  afterAll(async () => {

  });

  it("Test01 - By default, Add item button should be in focussed state", async () => {
    await itemsPage.isAddItemButtonInFocus();
  });

  it("Test02 - Verify the Add item button text", async () => {
    expect(await itemsPage.getAddItemButtonText()).toBe(jsonItems.expectedText.addItemButtonText);
  });
});