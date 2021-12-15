import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Dimension annotation and verify annotation properties', () => {
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _annotationHelper = new AnnotationHelper();

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord495, CoordinatesResources.XCoord500];
  const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
    await browser.sleep(1000);
    await _annotationHelper.mouseMoveToXYCoordClick(xArray[1], yArray[1]);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  it('should draw Dimension annotation - verify details Type Annotation from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Dimension');
  });

  it('should draw Dimension annotation - verify details User from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
  });

  it('should draw Dimension annotation - verify details Total Length from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationLengthCount()).toBe('29.65');
  });

});
