import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Dimension annotation and verify annotation properties', () => {
  let _estimate: Estimate;
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _annotationHelper = new AnnotationHelper();
  
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord495, CoordinatesResources.XCoord500];
  const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

  beforeAll(async () => {
    _estimate = await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
    await browser.sleep(1000);
    await _annotationHelper.mouseMoveToXYCoordClick(xArray[1], yArray[1]);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  it('should draw Dimension annotation - verify details Type Annotation from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsType()).toBe('Dimension');
  });

  it('should draw Dimension annotation - verify details User from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUser()).toBe('LCC Protractor');
  });

  it('should draw Dimension annotation - verify details Total Length from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsTotalLengthAndCount()).toBe('95.13 ft');
  });

});
