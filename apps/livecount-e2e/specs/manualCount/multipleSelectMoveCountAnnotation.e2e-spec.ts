import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { MultipleAnnotationSelectHelper } from '../../helpers/multipleAnnotationSelect/multipleAnnotationSelect.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and move Manual Count points then verify annotation properties', () => {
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

  describe('Multiple Select 2 points in Manual Count Point Group via CONTROL CLICK then MOVE then verify annotation properties', () => {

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
      const xSelectArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const ySelectArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.ControlClickAnnotationsModify(xSelectArray, ySelectArray, 'Move', 200, 150, 100, 150);
      await browser.sleep(500);
    });

    it('should verify annotation location properties for each moved point in CONTROL CLICK multiple selection', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('left', 0, 1)).toBe(-803.8285714285715);
        expect(await _stateHandler.GetAnnotationPropertyValue('top', 0, 1)).toBe(-247.2857142857143);
        expect(await _stateHandler.GetAnnotationPropertyValue('left', 0, 2)).toBe(-666.6857142857144);
        expect(await _stateHandler.GetAnnotationPropertyValue('top', 0, 2)).toBe(-247.2857142857143);
    });
  });

  describe('Multiple Select 2 points in Manual Count Point Group via CONTROL CLICK then MOVE then verify annotation properties', () => {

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

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.BoxInAnnotationsModify(390, 510, 290, 310, 'Move', 400, 450, 300, 650);
      await browser.sleep(500);
    });

    it('should verify annotation location properties for each moved point in BOX IN multiple selection', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('left', 1, 1)).toBe(-392.4000000000001);
        expect(await _stateHandler.GetAnnotationPropertyValue('top', 1, 1)).toBe(438.4285714285715);
        expect(await _stateHandler.GetAnnotationPropertyValue('left', 1, 2)).toBe(-255.25714285714298);
        expect(await _stateHandler.GetAnnotationPropertyValue('top', 1, 2)).toBe(438.4285714285715);
    });
  });

  describe('Multiple Select entire point group via DOUBLE CLICK then MOVE entire point group then verify annotation properties', () => {

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.DoubleClickAnnotationModify(500, 100, 'Move', 700, 700, 100, 700);
      await browser.sleep(500);
    });

    it('should verify annotation location properties for Point Group moved in Double Click multiple selection', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 0)).toBe(-323.82857142857154);
        expect(await _stateHandler.GetAnnotationPropertyValue('top', 2, 0)).toBe(507.00000000000006);
        expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 1)).toBe(-186.6857142857143);
        expect(await _stateHandler.GetAnnotationPropertyValue('top', 2, 1)).toBe(507.00000000000006);
        expect(await _stateHandler.GetAnnotationPropertyValue('left', 2, 2)).toBe(-49.5428571428572);
        expect(await _stateHandler.GetAnnotationPropertyValue('top', 2, 2)).toBe(507.00000000000006);
    });

  });
});
