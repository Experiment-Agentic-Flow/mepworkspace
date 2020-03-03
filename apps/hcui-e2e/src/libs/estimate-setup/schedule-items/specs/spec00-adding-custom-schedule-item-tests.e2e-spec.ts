import { generateUniqueName } from "../../../common/utils/name-helper.util";
import { createNewEstimate } from "../../../estimates/utils/create-view-delete-estimates-helper.util";
import { EstimateLaborUnits, EstimateMeasurementUnits } from "../../../estimates/pages/create-estimate-pop-up.page";
import { ScheduleItemsPage } from "../../schedule-items/pages/schedule-items.page";
import { EstimateSetupPage } from "../../pages/estimate-setup.page";
import { addNewScheduleItem } from "../../schedule-items/utils/add-edit-delete-schedule-item.util";
import { login } from "../../../authenticate/utils/login-helper.util";
import { TicksheetPage } from "../../../ticksheet/pages/ticksheet.page";
import { addSystem, assignSheduleListToSystem } from "../../../systems/utils/add-system-helper.util";
import { navigateToTicksheetPage } from "../../../common/utils/navigation-helper.util";
import { createAndAddTakeoffItem } from "../../../ticksheet/utils/upload-takeoff-item-helper.util";
import { browser } from "protractor";

describe('Spec01 - Add custom schedule item tests', () => {
  const estimateName = generateUniqueName('AddCustomScheduleItemTests');
  const estimateSetUpPage = new EstimateSetupPage();
  const scheduleItemsPage = new ScheduleItemsPage();
  const ticksheetPage = new TicksheetPage();

  beforeAll(async (done) => {
    await login();
    await createNewEstimate(estimateName, EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
    await estimateSetUpPage.clickScheduleItemsLink();
    done();
  })

  it('Test01 ensure that custom item added on ticksheet page with schedule item type is added in schedule item grid', async () => {
    await addNewScheduleItem(0, ['Item0', 'Description0', 'Pipe', '450.000', '330.00', 'Count based']);
    await estimateSetUpPage.clickSystemsLink();
    await addSystem('Chilled Water (Return)');
    await assignSheduleListToSystem('Chilled Water (Return)','Pipe', true);
    await navigateToTicksheetPage();
    await createAndAddTakeoffItem('Pipe-Chilled Water (Return)','NewCustomItem1','No Size','390.000','4.50',100.00);
    await ticksheetPage.navigateToScheduleItemsPage();
    await browser.sleep(1000);
    expect(await scheduleItemsPage.getAllCellValuesForRow(1)).toEqual([' NewCustomItem1 ','  ', 'Pipe',' 4.500 ',' 390.00 ','Count based']);
  })
})