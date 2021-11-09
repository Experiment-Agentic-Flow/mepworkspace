import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Undo placed Length Segments and Points in run and verify annotation properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _stateHandler = new StateHandler();

  const projectName = 'LCC Automation'
  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw a 6 point 5 Segment Length Run group then Undo 4 points and 4 segments via Context Menu Undo', () => {
    const groupId1 = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
    const connectedLineId1 = _stateHandler.GetAnnotationPropertyValue('id', 0, 1);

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

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await new ContextMenuHelper().LaunchContextMenuAtLocationClickUndo('SingleClick', 100, 100, 'undo', 4);
      await _annotationHelper.endRun();
      await browser.sleep(500);
    });

    it('should verify annotation properties for Starting point in Length Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBe(groupId1);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('connectedLine');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('circle');
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 0, 0)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 0, 0)).toBe(connectedLineId1);
    });

    it('should verify annotation properties for Segment in Length Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBe(groupId1);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('connectedLine');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('line');
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 1)).toBe(4.68);
    });

    it('should verify annotation properties for Ending point in Length Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBe(groupId1);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('connectedLine');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 2)).toBe('circle');
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 0)).toBe(connectedLineId1);
    });
  });

  describe('Draw a 4 point 3 Segment Length Run group then Undo 2 points and 2 segments via Context Menu Undo', () => {
    const groupId2 = _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0);
    const connectedLineId2 = _stateHandler.GetAnnotationPropertyValue('id', 1, 1);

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

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await _annotationDrawHelper.UndoAnnotationDrawEscapeKey(2);
      await _annotationHelper.endRun();
      await browser.sleep(500);
    });

    it('should verify annotation properties for Starting point in Length Run', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).toBe(groupId2);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('connectedLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('circle');
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 0, 0)).toBe('start');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 0, 0)).toBe(connectedLineId2);
    });

    it('should verify annotation properties for Segment in Length Run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 1)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).toBe(groupId2);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 1)).toBe('connectedLine');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 1)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 1)).toBe('line');
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 1)).toBe(4.68);
    });

    it('should verify annotation properties for Ending point in Length Run', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 2)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 2)).toBe(groupId2);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 2)).toBe('connectedLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 2)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 2)).toBe('circle');
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 2, 0)).toBe('end');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 2, 0)).toBe(connectedLineId2);
    });
  });
});
