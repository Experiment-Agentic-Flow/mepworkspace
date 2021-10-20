import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Line Highlighter and verify annotation properties', () => {
  const _stateHandler = new StateHandler();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.XCoord150, CoordinatesResources.XCoord500];
  const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('lineHighlighter', 'click', xArray, yArray, 'endRun');
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('should verify annotation group properties for placed starting point in Line Highlighter annotation', () => {
    it('should verify annotation Type property for placed starting point in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('circle');
    });

    it('should verify annotation Group Type property for placed starting point in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('highlighterLine');
    });

    it('should verify annotation Drawing Id property for placed starting point in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });
  });

  describe('should verify annotation group properties for segment in Line Highlighter annotation', () => {
    it('should verify annotation Type property for placed segment in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('line');
    });

    it('should verify annotation Group Type property for placed segment in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('highlighterLine');
    });

    it('should verify annotation Drawing Id property for placed segment in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
    });
  });

  describe('should verify annotation group properties for placed ending point in Line Highlighter annotation', () => {
    it('should verify annotation Type property for placed ending point in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 2)).toBe('circle');
    });

    it('should verify annotation Group Type property for placed ending point in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('highlighterLine');
    });

    it('should verify annotation Drawing Id property for placed ending point in Line Highlighter annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
    });
  });
});
