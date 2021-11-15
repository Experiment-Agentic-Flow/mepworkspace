import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Undo placed Manual Count Points in run and verify annotation properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _stateHandler = new StateHandler();

  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw a 6 point manual count annotation group then Undo 3 points via Context Menu Undo', () => {
    const groupId1 = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord85,
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord150,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord250,
        CoordinatesResources.XCoord300,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await new ContextMenuHelper().LaunchContextMenuAtLocationClickUndo('SingleClick', 100, 100, 'undo', 3);
      await _annotationHelper.endRun();
      await browser.sleep(500);
    });

    it('should verify annotation properties for FIRST placed manual Count point in annotation group', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBe(groupId1);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('pointGroup');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('circle');
    });

    it('should verify annotation properties for SECOND placed manual Count point in annotation group', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBe(groupId1);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('pointGroup');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('circle');
    });

    it('should verify annotation properties for THIRD placed manual Count point in annotation group', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBe(groupId1);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('pointGroup');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 2)).toBe('circle');
    });
  });

  describe('Draw a 4 point manual count annotation group then Undo 2 points via Escape Key', () => {
    const groupId2 = _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0);

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord85,
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord150,
        CoordinatesResources.XCoord200,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await _annotationDrawHelper.UndoAnnotationDrawEscapeKey(2);
      await _annotationHelper.endRun();
      await browser.sleep(500);
    });

    it('should verify annotation properties for FIRST placed manual Count point in annotation group', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).toBe(groupId2);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('pointGroup');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('circle');
    });

    it('should verify annotation properties for SECOND placed manual Count point in annotation group', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 1)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).toBe(groupId2);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 1)).toBe('pointGroup');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 1)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 1)).toBe('circle');
    });
  });
});
