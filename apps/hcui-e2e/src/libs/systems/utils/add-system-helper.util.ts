import { SystemsPage } from "../pages/systems.page";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";

export async function addSystems(systemNames: string[]): Promise<void> {
  const systemsPage = new SystemsPage();

  for (let i = 0; i <= systemNames.length - 1; i++) {
    await systemsPage.clickAddSystemButton(systemNames[i]);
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