import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';

import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Verify Canvas Annotation Toolbar buttons - en US', () => {
  const _stateHandler = new StateHandler();
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord150, CoordinatesResources.XCoord500];
  const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewEstimateSetActiveDrawingScaleCanvas(drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('lineHighlighter', 'click', xArray, yArray);
    await browser.sleep(5000);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });
  it('should verify Rectangle Annotation Button is present on canvas annotation toolbar with tool tip', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0)).toBe('Rectangle');
  });
});
