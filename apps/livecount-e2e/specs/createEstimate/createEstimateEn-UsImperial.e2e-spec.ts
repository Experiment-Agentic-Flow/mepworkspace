import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { EstimatesPage } from '../../../hcui-e2e/page-models/estimates/estimates.page';

describe('Create New Estimate en-US Imperial and verify estimate creation', () => {
  let _estimate: Estimate;
  
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    _estimate = await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  it('should verify Estimate Name is present in header', async () => {
    expect(await new EstimatesPage().GetEstimateNameHeaderText()).toBe(_estimate.EstimateName);
  });
});
