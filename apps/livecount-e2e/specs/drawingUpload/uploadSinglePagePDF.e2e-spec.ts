import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { DrawingPage } from '../../../hcui-e2e/page-models/estimates/drawings/drawings.page';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';

const dateFormat = require('dateformat');

describe('Upload single page pdf and verify drawing list', () => {
  const _drawingPage = new DrawingPage();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectWithEstimateUploadDrawing(projectName, drawingName);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  it('Should verify drawing name of uploaded file', async () => {
    expect(await _drawingPage.GetTextDrawingName(0)).toBe('AutoCountDrawingPDF');
  });

  it('Should verify drawing Uploaded Date Time Format', async () => {
    expect(await _drawingPage.GetTextDrawingUploadedDateTime(0)).toContain('Uploaded');
    expect(await _drawingPage.GetTextDrawingUploadedDateTime(0)).toContain(dateFormat(new Date(), 'mmm d, yyyy'));
  });
});
