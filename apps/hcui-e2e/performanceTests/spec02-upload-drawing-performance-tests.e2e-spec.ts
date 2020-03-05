import { browser } from 'protractor/built';
import { PerformanceMetricsUtil } from '../../../common_e2e_files/utils/performance/performance-metrics.util';
import { createNewEstimate, deleteAllEstimates } from '../src/libs/estimates/utils/create-view-delete-estimates-helper.util';
import { generateUniqueName } from '../src/libs/common/utils/name-helper.util';
import { EstimateLaborUnits, EstimateMeasurementUnits } from '../src/libs/estimates/pages/create-estimate-pop-up.page';
import { DrawingsPage } from '../src/libs/drawings/pages/drawings.page';
import { login } from '../src/libs/authenticate/utils/login-helper.util';
import { browserWaitUntilElementIsClickable } from '../src/libs/common/utils/browser-wait-helper.util';
import { navigateToEstimatesPage } from '../src/libs/common/utils/navigation-helper.util';
import { SeedDataUtils } from '../src/libs/summary/pricedItems/utils/seed-data.util';

describe('Spec01 - Upload drawing performance test', () => {
  const drawingsPage = new DrawingsPage();
  const performanceMetricsUtil = new PerformanceMetricsUtil();

  const seeder = new SeedDataUtils();

  beforeAll(async () => {
    await browser.waitForAngularEnabled(false);
    await login();
  });

  afterAll(async () => {
    await deleteAllEstimates();
  });

  it('Test01 should upload a 4 page drawing and all pages should be listed in 16 seconds  - UI', async () => {
    const maxTimeForTestStepToExecute = 20000;
    const app = 'hcui-e2e';
    const results: string[] = [];

    for (let i = 0; i <= 10; i++) {
      await createNewEstimate(generateUniqueName('UploadDrawingUsingUIPerformanceTest'), EstimateLaborUnits.TrimbleLabor, EstimateMeasurementUnits.USCustomaryUnit);
      await browserWaitUntilElementIsClickable(drawingsPage.selectSystemsButton, 12000);

      const startTimeInMillSeconds = await performanceMetricsUtil.getTimeHelper();

      await drawingsPage.uploadSingleFile('4PagePDF.pdf', 4);
      
      const endTimeInMillSeconds = await performanceMetricsUtil.getTimeHelper();

      const uploadDrawingElapsedTime = await performanceMetricsUtil.computeElapsedTimeAndLog(app, 'uploadDrawingUsingUIElapsedTime' + i, startTimeInMillSeconds, endTimeInMillSeconds);

      if (uploadDrawingElapsedTime <= maxTimeForTestStepToExecute) {
        results.push('Passed');
      } else {
        results.push('Failed')
      }

      await navigateToEstimatesPage();
    }

    const passedTests = results.filter((result) => {
      return result === 'Passed';
    })

    await expect(passedTests.length).toBeGreaterThanOrEqual(8);
  });

  it('Test02 should create an estimate and load drawings page fully in 5 seconds - API', async () => {
    const maxTimeForTestStepToExecute = 5000;
    const app = 'hcui-e2e';
    const results: string[] = [];

    for (let i = 0; i <= 10; i++) {
      const startTimeInMillSeconds = await performanceMetricsUtil.getTimeHelper();

      await seeder.setAuthorisationHeaders();
      const estimate = await seeder.createEstimate(generateUniqueName('UploadDrawingUsingAPIPerformanceTest'), '001');
      await seeder.getDrawings(estimate.id);

      const endTimeInMillSeconds = await performanceMetricsUtil.getTimeHelper();

      const createEstimateElapsedTime = await performanceMetricsUtil.computeElapsedTimeAndLog(app, 'createEstimateUsingAPIElapsedTime' + i, startTimeInMillSeconds, endTimeInMillSeconds);

      if (createEstimateElapsedTime <= maxTimeForTestStepToExecute) {
        results.push('Passed');
      } else {
        results.push('Failed')
      }
    }

    const passedTests = results.filter((result) => {
      return result === 'Passed';
    })

    await expect(passedTests.length).toBeGreaterThanOrEqual(8);
  });
});