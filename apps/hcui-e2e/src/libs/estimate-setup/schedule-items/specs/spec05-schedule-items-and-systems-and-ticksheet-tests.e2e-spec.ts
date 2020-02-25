import { login } from "../../../authenticate/utils/login-helper.util";
import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { createNewEstimate, deleteEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { ScheduleItemsPage, ScheduleItemsGridColumns } from "../../schedule-items/pages/schedule-items.page";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { addNewScheduleItem, addMultipleItems } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";
import { browser } from "protractor";
import { addSystem } from "../../../systems/utils/add-system-helper.util";
import { ItemLists, SystemsPage } from "../../../systems/pages/systems.page";
import { browserWaitUntilElementIsClickable } from "../../../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { navigateToSystemsPage } from "../../../common/utils/navigation-helper.util";
import { AssignSchedulePanePage } from "../../../systems/pages/assign-schedule-items-pane.page";

describe('Spec05 - Schedule items and systems and takeoff tests', () => {
  const estimateName = generateUniqueName('ScheduleItemsSystemsAndTakeoffTests');
  const scheduleItemsPage = new ScheduleItemsPage();
  const estimateSetupPage = new EstimateSetupPage();
  const systemsPage = new SystemsPage();
  const assignScheduleItemsPanePage = new AssignSchedulePanePage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetupPage.clickScheduleItemsLink();
    await addMultipleItems(0, 2, [
      ['CHWP-1', 'Description01', 'Vertical Inline', '16.97', '2,315.00', 'Count based'],
      ['CHWP-2', 'Description2', 'Inline', '1.55', '140.00', 'Count based'],
      // ['HWP-1', 'Description2', 'End Suction', '16.97', '4,050.00', 'Count based'],
      // ['HWP-2', 'Description2', 'Vertical Inline', '4.03', '935.00', 'Count based'],
    ]);
    done();
  })

  afterAll(async (done) => {
    await deleteEstimate(estimateName);
    done();
  })

  it('Test01 ensure that correct items are displayed under correct item type on systems page', async () => {
    await navigateToSystemsPage();
    await addSystem('Chilled Water (Return)');
    await assignScheduleItemsPanePage.selectScheduleItem('Inline');
    await systemsPage.clickSystemToAddScheduleItem('Chilled Water (Return)');
    await browser.sleep(1500);
  })
})