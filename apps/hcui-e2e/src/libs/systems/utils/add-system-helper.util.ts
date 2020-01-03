import { SystemsPage } from "../pages/systems.page";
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
  await systemsPage.clickAddItem();
  await systemsPage.clickCreateNewSystemButton();
  await systemsPage.clickItemList();
  await systemsPage.clickItemListDropDown();    
  await systemsPage.selectItemList(picklist);  
  await systemsPage.addthisButton.click();
  }





