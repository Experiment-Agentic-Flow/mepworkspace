import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { MultipleAnnotationSelectHelper } from '../../helpers/multipleAnnotationSelect/multipleAnnotationSelect.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and move Length run then verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _multipleAnnotationSelectHelper = new MultipleAnnotationSelectHelper();
  const _stateHandler = new StateHandler();

  const projectName = 'LCC Automation';
  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Multiple Select 2 points in length run via CONTROL CLICK then MOVE then verify annotation properties', () => {
    const connectedLine1Id = _stateHandler.GetAnnotationPropertyValue('id', 0, 1);
    const connectedLine2Id = _stateHandler.GetAnnotationPropertyValue('id', 0, 3);
    const connectedLine3Id = _stateHandler.GetAnnotationPropertyValue('id', 0, 5);

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];
      const xSelectArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord300];
      const ySelectArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.ControlClickAnnotationsModify(
        xSelectArray,
        ySelectArray,
        'Move',
        xArray[0],
        100,
        yArray[0],
        250
      );
    });

    it('should verify annotation properties for START POINT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 0, 0)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 0, 0)).toBe(connectedLine1Id);
    });

    it('should verify annotation properties for FIRST CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 1)).toBe(20.6);
    });

    it('should verify annotation properties for INTERIOR POINT 1 of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 0)).toBe(connectedLine1Id);
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 1)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 1)).toBe(connectedLine2Id);
    });

    it('should verify annotation properties for SECOND CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 3)).toBe(20.6);
    });

    it('should verify annotation properties for INTERIOR POINT 2 of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 4, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 4, 0)).toBe(connectedLine2Id);
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 4, 1)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 4, 1)).toBe(connectedLine3Id);
    });

    it('should verify annotation properties for THIRD CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 5)).toBe(20.6);
    });

    it('should verify annotation properties for END POINT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 6, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 6, 0)).toBe(connectedLine3Id);
    });
  });

  describe('Multiple Select 2 points in length run via BOX IN then MOVE then verify annotation properties', () => {
    const connectedLine1Id = _stateHandler.GetAnnotationPropertyValue('id', 1, 1);
    const connectedLine2Id = _stateHandler.GetAnnotationPropertyValue('id', 1, 3);
    const connectedLine3Id = _stateHandler.GetAnnotationPropertyValue('id', 1, 5);

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
        CoordinatesResources.XCoord600,
      ];
      const yArray = [
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.BoxInAnnotationsModify(390, 510, 290, 310, 'Move', 400, 400, 300, 550);
    });

    it('should verify annotation properties for START POINT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 0, 0)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 0, 0)).toBe(connectedLine1Id);
    });

    it('should verify annotation properties for FIRST CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 1)).toBe(30.77);
    });

    it('should verify annotation properties for INTERIOR POINT 1 of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 2, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 2, 0)).toBe(connectedLine1Id);
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 2, 1)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 2, 1)).toBe(connectedLine2Id);
    });

    it('should verify annotation properties for SECOND CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 3)).toBe(11.43);
    });

    it('should verify annotation properties for INTERIOR POINT 2 of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 4, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 4, 0)).toBe(connectedLine2Id);
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 4, 1)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 4, 1)).toBe(connectedLine3Id);
    });

    it('should verify annotation properties for THIRD CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 5)).toBe(30.77);
    });

    it('should verify annotation properties for END POINT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 6, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 6, 0)).toBe(connectedLine3Id);
    });
  });

  describe('Multiple Select entire run via DOUBLE CLICK then MOVE entire run then verify annotation properties', () => {
    const connectedLine1Id = _stateHandler.GetAnnotationPropertyValue('id', 2, 1);
    const connectedLine2Id = _stateHandler.GetAnnotationPropertyValue('id', 2, 3);

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.DoubleClickAnnotationModify(500, 100, 'Move', 700, 700, 100, 700);
    });

    it('should verify annotation properties for START POINT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 2, 0, 0)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 2, 0, 0)).toBe(connectedLine1Id);
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 0)).toBe(-323.82857142857154);
    });

    it('should verify annotation properties for FIRST CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 2, 1)).toBe(11.43);
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 1)).toBe(-255.25714285714292);
    });

    it('should verify annotation properties for INTERIOR POINT 2 of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 2, 2, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 2, 2, 0)).toBe(connectedLine1Id);
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 2, 2, 1)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 2, 2, 1)).toBe(connectedLine2Id);
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 2)).toBe(-186.6857142857143);
    });

    it('should verify annotation properties for SECOND CONNECTED SEGMENT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 2, 3)).toBe(11.43);
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 3)).toBe(-118.11428571428576);
    });

    it('should verify annotation properties for END POINT of moved Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 2, 4, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 2, 4, 0)).toBe(connectedLine2Id);
      expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 0)).toBe(-323.82857142857154);
    });
  });
});
