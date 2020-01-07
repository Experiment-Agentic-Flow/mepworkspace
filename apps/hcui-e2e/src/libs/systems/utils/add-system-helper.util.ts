import { SystemsPage, ItemLists } from "../pages/systems.page";

export async function addSystems(systemNames: string[]): Promise<void> {
  const systemsPage = new SystemsPage();

  for (let i = 0; i <= systemNames.length - 1; i++) {
    await systemsPage.clickAddSystemButton();
    await systemsPage.selectSystem(systemNames[i]);
    await systemsPage.clickCreateNewSystemButton();
    await systemsPage.saveSelectedSystem();
  }
}

export async function addNewCustomSystem(systemName: string, itemList: ItemLists): Promise<void> {
  const systemsPage = new SystemsPage();

  await systemsPage.clickAddSystemButton();
  await systemsPage.enterNewCustomSystemName(systemName);
  await systemsPage.clickAddItemLink();
  await systemsPage.clickCreateNewSystemButton();
  await systemsPage.clickAddItemListButton();
  await systemsPage.clickItemListDropDownBox();
  await systemsPage.selectItemList(itemList);
  await systemsPage.saveSelectedSystem();
}





