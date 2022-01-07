import { browser } from 'protractor';
//import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { DrawingPage } from '../../../hcui-e2e/page-models/estimates/drawings/drawings.page';
//import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';

const dateFormat = require('dateformat');

describe('Upload single page pdf and verify drawing list', () => {
  const _drawingPage = new DrawingPage();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';

  beforeAll(async () => {
    await new CreateJobHelper().LoginCreateNewLiveCountJobUploadDrawing(drawingName)
    await browser.sleep(8000);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  it('Should verify drawing name of uploaded file', async () => {
    expect(await _drawingPage.GetTextDrawingName(0)).toBe('AutoCountDrawingPDF');
  });

  it('Should verify drawing Uploaded Date Time Format', async () => {
    expect(await _drawingPage.GetTextDrawingUploadedDateTime(0)).toContain(dateFormat(new Date(), 'mm/dd/yyyy'))
  });
});
