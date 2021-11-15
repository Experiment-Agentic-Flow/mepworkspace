import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Dimension annotation and verify annotation properties', () => {
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord495, CoordinatesResources.XCoord500];
  const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  it('should verify annotation Length property for placed Dimension annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 1)).toBe(29.65);
  });

  it('should verify annotation Type property for placed Dimension annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('line');
  });

  it('should verify annotation Group Type property for placed Dimension annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('dimensionLine');
  });

  it('should verify annotation Drawing Id property for placed Dimension annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
  });
});
