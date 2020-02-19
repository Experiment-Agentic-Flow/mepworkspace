import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";
import { ItemsPage } from "../pages/items-page.page";
import { browserWaitUntilVisibilityOf} from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";


const createNewLibraryUtil = new CreateNewLibraryUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../itemsPage/testData/data.json');

describe("Item Undo validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewLibraryUtil.createNewLibraryWithACostCenterAndWBS();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, 70000);
    await itemsPage.addItem(0);
    await itemsPage.clickMoreDelete(0);
  });

  afterAll(async () => {

  });

  it("Test01 - Clicking UNDO button will retrieve back the deleted item", async () => {
    await itemsPage.clickSnackBarUndoButton();
    expect(await itemsPage.getListOfItemCodes()).toContain(ItemsPageGlobals.itemCode);
  });

});