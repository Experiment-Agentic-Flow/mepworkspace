import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Polygon annotation and verify annotation properties', () => {
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord250, CoordinatesResources.XCoord200, CoordinatesResources.XCoord100];
  const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord150, CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  it('should verify annotation Area property for placed Polygon annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('area', 0, 0)).toBe(12500);
  });

  it('should verify annotation Length property for placed Polygon annotation', async () => {
    expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 0)).toBe(441.4214);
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
