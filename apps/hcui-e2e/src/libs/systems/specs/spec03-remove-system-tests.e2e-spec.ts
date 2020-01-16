import { async } from "rxjs/internal/scheduler/async";
import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { addSystems } from "../utils/add-system-helper.util";
import { SystemsPage } from "../pages/systems.page";
import { browser } from "protractor";
import { deleteAllDrawings } from "common_e2e_files/utils/delete-drawings.util";
import { navigateToTicksheetPage } from "../../common/utils/navigation-helper.util";
import { TicksheetPage } from "../../ticksheet/pages/ticksheet.page";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";

describe('spec01-Remove system', () => {
  const estimateName = generateUniqueName('removeNewSystemTests');
  const drawingsPage = new DrawingsPage();
  //const drawingName = 'E1.1 - Trimble WCO';
  const systemsPage = new SystemsPage();
  const ticksheetPage = new TicksheetPage();

  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
   //await drawingsPage.uploadSingleFile(drawingName);
    await drawingsPage.clickSelectSystemButton();
    await addSystems(['Chilled Water (Return)']);
    done();
  })
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01-Ensure sytem is removed without take-off item', async() => {
    await systemsPage.selectSystemForEditing('Chilled Water (Return)');
    await systemsPage.clickRemoveSystemButton();
    await systemsPage.clickremoveButtonOnRemoveSystemPopUpDialogue();
    await browser.sleep(50000);
    expect(await systemsPage.isSystemSavedAndDisplayed('Chilled Water (Return)')).toBe(false);

  })

  it('Test02-Ensure that system is not removed with take-off item',async()=>{
    await addSystems(['Chilled Water (Return)']);
    await navigateToTicksheetPage();
    await addTakeoffItem('Malleable Iron, Black, 150#, Thread-Chilled Water (Return)', 'Nipple Std Wt Blk Stl x4','1/8',10);
    await ticksheetPage.clickMenuButton();
    await ticksheetPage.estimateSetUpLink.click();
    expect(await systemsPage.isSystemSavedAndDisplayed('Chilled Water (Return)')).toBe(true);
    
  })
})