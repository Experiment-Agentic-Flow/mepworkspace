import { loginIfUserIsNotAlreadyLoggedIn } from "../../authenticate/utils/login-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../estimates/pages/create-estimate-pop-up.page";
import { createNewEstimate, deleteEstimate } from "../../estimates/utils/create-view-delete-estimates-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { DrawingsPage } from "../../drawings/pages/drawings.page";
import { addSystems } from "../utils/add-system-helper.util";
import { SystemsPage } from "../pages/systems.page";
import { browser } from "protractor";
import { navigateToTicksheetPage, navigateToSystemsPage } from "../../common/utils/navigation-helper.util";
import { addTakeoffItem } from "../../ticksheet/utils/upload-takeoff-item-helper.util";

describe('spec01- Remove system Tests', () => {
  const estimateName = generateUniqueName('RemoveNewSystemTests');
  const drawingsPage = new DrawingsPage();
  const systemsPage = new SystemsPage();
  
  beforeAll(async (done) => {
    await loginIfUserIsNotAlreadyLoggedIn();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await drawingsPage.clickSelectSystemButton();
    await addSystems(['Chilled Water (Return)']);
    done();
  })
  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure system can be removed when there is no takeoff item associated with it', async() => {
    await systemsPage.selectSystemForEditing('Chilled Water (Return)');
    await systemsPage.clickRemoveSystemButton();
    await systemsPage.clickRemoveButtonOnRemoveSystemPopUpDialogue();
    await browser.sleep(50000);
    expect(await systemsPage.isSystemSavedAndDisplayed('Chilled Water (Return)')).toBe(false);
  })

  it('Test02 ensure that system cannot be removed when there is a takeoff item associated with it',async()=>{
    await addSystems(['Chilled Water (Return)']);
    await navigateToTicksheetPage();
    await addTakeoffItem('Malleable Iron, Black, 150#, Thread-Chilled Water (Return)', 'Nipple Std Wt Blk Stl x4','1/8',10);
    await navigateToSystemsPage();    
    expect(await systemsPage.isSystemSavedAndDisplayed('Chilled Water (Return)')).toBe(true);
  })
})