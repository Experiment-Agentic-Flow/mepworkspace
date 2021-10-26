import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Polygon annotation and verify annotation properties', () => {
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord150, CoordinatesResources.XCoord85];
  const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150, CoordinatesResources.YCoord500];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, 'endRun');
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  it('should verify annotation Area property for placed Polygon annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('area', 0, 0)).toBe(15723.6633);
  });

  it('should verify annotation Length property for placed Polygon annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 0)).toBe(268.9585);
  });

  it('should verify annotation Type property for placed Polygon annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('polygon');
  });

  it('should verify annotation Group Type property for placed Polygon annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('connectedPolygon');
  });

  it('should verify annotation Drawing Id property for placed Polygon annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
  });
});
