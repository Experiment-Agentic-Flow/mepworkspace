import { SystemsPage, ItemLists } from "../pages/systems.page";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";
import { browser } from "protractor";


export async function addSystems(systemNames: string): Promise<void> {
  const systemsPage = new SystemsPage();
  await systemsPage.clickAddSystemButton(systemNames);
  await systemsPage.selectSystem(systemNames);
  await systemsPage.clickCreateNewSystemButton();
  await systemsPage.saveSelectedSystem();
}

export async function addNewItemList(systemName: string, picklist): Promise<void> {
  const systemsPage = new SystemsPage();
  await systemsPage.typeSelectSystemInputBox(systemName);
  await systemsPage.clickLinkedText();
  await systemsPage.clickCreateNewSystemButton();
  await systemsPage.clickAddItemList();
  await browser.sleep(1000);
  await systemsPage.selectItemList(picklist);
  await browser.sleep(2000);
  //await systemsPage.selectItemList(itemList);
  //await systemsPage.addthisButton.click();

}

