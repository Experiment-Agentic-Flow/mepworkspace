import { CreateCostLibraryPage } from "../pages/create-cost-library.page";

export async function createNewCostLibrary(libraryName) {
  const createCostLibraryPage = new CreateCostLibraryPage();

  await createCostLibraryPage.enterNewCostLibraryName(libraryName);
  await createCostLibraryPage.clickCreateButton();
}