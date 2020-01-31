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

export async function renameSystem(systemName: string, newSystemName: string): Promise<void> {
  const systemsPage = new SystemsPage();

  await systemsPage.selectSystemForEditing(systemName);
  await systemsPage.enterNewSystemName(newSystemName);
  await systemsPage.saveSelectedSystem();
}

export async function deleteItemListsForSelectedSystem(requiredItemList: ItemLists): Promise<void> {
  const systemsPage = new SystemsPage();

  let noOfItemLists = await systemsPage.getNumberOfItemsInSelectedSystem();
  for (let itemListNumber = 0; itemListNumber < noOfItemLists; itemListNumber++) {
    const itemListText = await systemsPage.getItemListDescriptionInEditMode(itemListNumber);
    if (itemListText === requiredItemList) {
      await systemsPage.clickDeleteItemListButton(itemListNumber);
      noOfItemLists = noOfItemLists - 1;
    }
  }
}

export async function addNewItemList(systemName: string, itemList: ItemLists): Promise<void> {
  const systemsPage = new SystemsPage();
  await systemsPage.selectSystemForEditing(systemName);
  await systemsPage.clickAddItemListButton();
  await systemsPage.clickItemListDropDownBox();
  await systemsPage.selectItemList(itemList);
  await systemsPage.saveSelectedSystem();
}

export async function addNewCustomSystem(systemName: string, itemList: ItemLists): Promise<void> {
  const systemsPage = new SystemsPage();

  await systemsPage.clickAddSystemButton();
  await systemsPage.enterNewCustomSystemName(systemName);
  await systemsPage.clickAddSystemLink();
  await systemsPage.clickCreateNewSystemButton();
  await systemsPage.clickAddItemListButton();
  await systemsPage.clickItemListDropDownBoxForCustomSystem();
  await systemsPage.selectItemList(itemList);
  await systemsPage.saveSelectedSystem();
}

export async function removeSystem(systemName: string): Promise<void> {
  const systemsPage = new SystemsPage();

  await systemsPage.selectSystemForEditing(systemName);
  await systemsPage.clickRemoveSystemButton();
  await systemsPage.clickRemoveButtonOnRemoveSystemPopUpDialogue(systemName);
}




