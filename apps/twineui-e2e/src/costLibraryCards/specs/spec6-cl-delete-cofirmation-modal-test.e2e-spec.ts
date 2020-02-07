import { loginIfUserIsNotAlreadyLoggedIn } from "../../common/utils/login-helper.util";
import { CostLibraryCardsPage } from "../pages/cost-library-cards.page";
import { CreateNewCostLibraryUtil } from "../../costLibraryCreationWizard/utils/create-cost-library-helper.util";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { DeleteAllLibrariesUtil } from "../utils/delete-all-libraries-helper.util";

const costLibraryCardsPage = new CostLibraryCardsPage();
const createNewCostLibraryUtil = new CreateNewCostLibraryUtil();
const itemsPage = new ItemsPage();
const deleteAllLibrariesUtil = new DeleteAllLibrariesUtil();
const jsonCostLibraryCardsData = require('../testData/data.json')

describe("Cost library tile - CL Confirm Delete modal validations", () => {

  beforeAll(async () => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await deleteAllLibrariesUtil.deleteAllExistingCostLibraries();
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await createNewCostLibraryUtil.createNewCostLibrary();
  });

  it("Test01 - Clicking the more-delete option should display the confirmation modal", async () => {
    await itemsPage.clickBreadCrumb();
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

  it("Test05 - The default cursor focus should be on the type delete text input field", async () => {
    expect(await costLibraryCardsPage.isTypeDeleteTextInputBorderBottomBlue()).toBe(true);
  });

  it("Test06 - Ok button on the Confirm Delete WBS Hierarchy dialog box should be in the disabled state by default", async () => {
    expect(await costLibraryCardsPage.isOkButtonOnTheConfirmDeleteCLModalEnabled()).toBe(false);
  });
});