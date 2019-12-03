import { SystemsPage } from "../pages/systems.page";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";

export async function addSystems(systemNames: string[]): Promise<void> {
  const systemsPage = new SystemsPage();

  for (let i = 0; i <= systemNames.length - 1; i++) {
    await systemsPage.clickAddSystemButton(systemNames[i]);
    await systemsPage.selectSystem(systemNames[i]);
    await systemsPage.saveSelectedSystem(systemNames[i]);
  }

}