import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Perform ADD TO RUN for existing Length Annotation and verify properties', () => {
  const _stateHandler = new StateHandler();
  const _annotationHelper = new AnnotationHelper();

  const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
  const groupId = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
  const ExistingRunConnectedLineId = _stateHandler.GetAnnotationPropertyValue('id', 0, 1);
  const AddToRunConnectedLineId1 = _stateHandler.GetAnnotationPropertyValue('id', 0, 3);
  const AddToRunconnectedLineId2 = _stateHandler.GetAnnotationPropertyValue('id', 0, 5);

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord100];
    const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw two additional segments via Add to Run and verify properties of each additional point and segment placed', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await new ContextMenuHelper().LaunchContextMenuAtLocationClickMenuOption('SingleClick', 100, 85, 'addToRun');
      await _annotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
      await _annotationHelper.endRun();
      await browser.sleep(500);
    });

    it('should verify updated annotation properties for the Existing Runs End Point', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBe(groupId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('connectedLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 2)).toBe('circle');
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 0)).toBe('end');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 0)).toBe(ExistingRunConnectedLineId);
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 1)).toBe('start');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 1)).toBe(AddToRunConnectedLineId1);
    });

    it('should verify annotation properties for the FIRST SEGMENT LENGTH placed via Add to Run', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 3)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 3)).toBe(groupId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 3)).toBe('connectedLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 3)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 3)).toBe('line');
        expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 3)).toBe(31.17);
    });

    it('should verify annotation properties for the FIRST POINT placed via Add to Run', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 4)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 4)).toBe(groupId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 4)).toBe('connectedLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 4)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 4)).toBe('circle');
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 4, 0)).toBe('end');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 4, 0)).toBe(AddToRunConnectedLineId1);
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 4, 1)).toBe('start');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 4, 1)).toBe(AddToRunconnectedLineId2);
    });

    it('should verify annotation properties for the SECOND SEGMENT LENGTH placed via Add to Run', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 5)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 5)).toBe(groupId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 5)).toBe('connectedLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 5)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 5)).toBe('line');
        expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 5)).toBe(50.95);
    });

    it('should verify annotation properties for the SECOND POINT placed via Add to Run', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 6)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 6)).toBe(groupId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 6)).toBe('connectedLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 6)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 6)).toBe('circle');
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 6, 0)).toBe('end');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 6, 0)).toBe(AddToRunconnectedLineId2);
    });
  });
});
