import { SystemsPage, ItemLists } from "../pages/systems.page";
import { AssignSchedulePanePage } from "../pages/assign-schedule-items-pane.page";
import { browser } from "protractor";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";

export async function addSystems(systemNames: string[], itemListsToAdd: string[] = ['']): Promise<void> {
  const systemsPage = new SystemsPage();

  for (let i = 0; i <= systemNames.length - 1; i++) {
    await addSystem(systemNames[i]);
  }
}

export async function addSystem(systemName: string, itemListsToAdd: ItemLists[] = []): Promise<void> {
  const systemsPage = new SystemsPage();

  await systemsPage.clickAddSystemButton();
  await systemsPage.selectSystem(systemName);
  await systemsPage.clickCreateNewSystemButton();
  if (itemListsToAdd.length > 0) {
    for (let itemListsIndex = 0; itemListsIndex <= itemListsToAdd.length - 1; itemListsIndex++) {
      await systemsPage.clickAddItemListButton();
      await systemsPage.clickItemListDropDownBoxForCustomSystem();
      await systemsPage.selectItemList(itemListsToAdd[itemListsIndex]);
    }
  }
  await systemsPage.saveSelectedSystem();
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

export async function deleteScheuleListAssignedToASytem(systemName: string, scheduleList: string): Promise<void> {
  const systemsPage = new SystemsPage();

  const scheduleItemNumber = await systemsPage.getScheduleItemNumberInAssignedSystem(systemName, scheduleList);
  await systemsPage.selectSystemForEditing(systemName);
  await systemsPage.deleteScheduleList(scheduleItemNumber);
  await systemsPage.saveSelectedSystem();
}

export async function assignSheduleListToSystem(systemName: string, scheduleList: string, allItemsSelected: boolean = false): Promise<void> {
  const assignSchedulePanePage = new AssignSchedulePanePage();
  const systemsPage = new SystemsPage();

  await assignSchedulePanePage.selectScheduleItem(scheduleList);
  await systemsPage.clickSystemToAddScheduleItem(systemName, allItemsSelected);
}




