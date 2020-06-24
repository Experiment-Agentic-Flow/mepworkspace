import { CreateTakeoffListPage } from "../pages/createTakeoffList.page";
import { ItemManagerPage } from "../../item-manager/pages/item-manager.page";

export async function createTakeoffList(takeoffListName: string): Promise<void> {
  const createTakeoffListPage = new CreateTakeoffListPage();
  const itemManagerPage = new ItemManagerPage();

  await itemManagerPage.clickAddNewButtonForTakeoffLists();
  await createTakeoffListPage.enterTakeoffListName(takeoffListName);
  await createTakeoffListPage.clickCreateTakeoffListButton();
}