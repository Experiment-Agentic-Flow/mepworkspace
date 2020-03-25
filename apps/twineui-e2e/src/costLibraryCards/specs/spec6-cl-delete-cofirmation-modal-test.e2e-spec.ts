import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";
import { CreateNewLibraryUtil } from "../../costLibraryCreationWizard/utils/create-new-library-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const createNewLibraryUtil = new CreateNewLibraryUtil();

const jsonCostLibraryCardsData = require('../testData/data.json')

describe("Cost library tile - CL Confirm Delete modal validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await createNewLibraryUtil.createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing();
  });

  afterAll(async () => {
    await costLibraryCardsPage.clickCancelButtonConfirmDeleteCLModal();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
  });

  it("Test01 - Clicking the more-delete option should display the confirmation modal", async () => {
    await costLibraryCardsPage.clickCLMoreButton(0);
    await costLibraryCardsPage.clickCLMoreDeleteOption(0);
    expect(await costLibraryCardsPage.isCLDeleteConfModalDisplayed()).toBe(true);
  });

  it("Test02 - Verify the title of Confirm Delete CL dialog box", async () => {
    expect(await costLibraryCardsPage.getConfirmDeleteCLModalTitle()).toBe(jsonCostLibraryCardsData.confirmDeleteCL.title);
  });

  it("Test03 - Verify the description of Confirm Delete CL dialog box", async () => {
    expect(await costLibraryCardsPage.getConfirmDeleteCLDialogDescription()).toBe(jsonCostLibraryCardsData.confirmDeleteCL.description);
  });

  it("Test04 - Verify the type delete text input label on the Confirm Delete CL dialog box", async () => {
    expect(await costLibraryCardsPage.getTypeDeleteTextInputLabel()).toBe(jsonCostLibraryCardsData.confirmDeleteCL.typeDeleteLabel);
  });

  it("Test05 - The default cursor focus should be in the type delete text input field", async () => {
    expect(await costLibraryCardsPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ok button on the Confirm Delete CL dialog box should be in the disabled state by default", async () => {
    expect(await costLibraryCardsPage.isOkButtonOnTheConfirmDeleteCLModalEnabled()).toBe(false);
  });
});