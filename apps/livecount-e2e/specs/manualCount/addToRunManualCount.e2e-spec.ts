import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Perform ADD TO RUN for existing Manual Count Annotation and verify properties', () => {
  const _stateHandler = new StateHandler();
  const _annotationHelper = new AnnotationHelper();
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
  const groupId = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
  const existingPointId = _stateHandler.GetAnnotationPropertyValue('id', 0, 0);

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    const xArray = [CoordinatesResources.XCoord85];
    const yArray = [CoordinatesResources.YCoord85];
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw 2 manual counted points via Add to Run and verify properties of each additional point placed', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord150];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

      await new ContextMenuHelper().LaunchContextMenuAtLocationClickMenuOption('SingleClick', 85, 85, 'addToRun');
      await _annotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
      await _annotationHelper.endRun();
      await browser.sleep(500);
    });

    it('should verify annotation DRAWING ID property for the two points placed via Add to Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for the two points placed via Add to Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBe(groupId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBe(groupId);
    });

    it('should verify annotation GROUP TYPE property for the two points placed via Add to Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('pointGroup');
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('pointGroup');
    });

    it('should verify annotation ID property for the two points placed via Add to Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).not.toBe(existingPointId);
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).not.toBe(existingPointId);
    });

    it('should verify annotation TYPE property for the two points placed via Add to Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('circle');
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 2)).toBe('circle');
    });
  });
});
