import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesPage } from '../../../hcui-e2e/page-models/estimates/estimates.page';

describe('Create New Estimate en-US Imperial and verify estimate creation', () => {
  let _estimate: Estimate;
  const _estimatesPage = new EstimatesPage();

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    _estimate = await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  it('should verify Estimate Name is present in header', async () => {
    expect(await _estimatesPage.GetEstimateNameHeaderText()).toBe(_estimate.EstimateName);
  });
});
