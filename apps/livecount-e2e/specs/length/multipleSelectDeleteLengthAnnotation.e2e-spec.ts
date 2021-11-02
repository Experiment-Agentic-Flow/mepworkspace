import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { MultipleAnnotationSelectHelper } from '../../helpers/multipleAnnotationSelect/multipleAnnotationSelect.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and Delete Length run then verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _multipleAnnotationSelectHelper = new MultipleAnnotationSelectHelper();
  const _toastMessagePage = new ToastMessagePage()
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

  describe('Multiple Select 2 points in length run via CONTROL CLICK then DELETE then verify annotation properties', () => {
    const connectedLine1Id = _stateHandler.GetAnnotationPropertyValue('id', 0, 1);

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
      ];
      const yArray = [
        CoordinatesResources.YCoord250,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord250,
        CoordinatesResources.YCoord100,
      ];
      const xSelectArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord300];
      const ySelectArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.ControlClickAnnotationsModify(xSelectArray, ySelectArray, 'Delete');
    });

    it('should verify annotation properties for START POINT of DELETED Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 0, 0)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 0, 0)).toBe(connectedLine1Id);
    });

    it('should verify annotation properties for CONNECTED SEGMENT of DELETED Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 1)).toBe(22.86);
    });

    it('should verify annotation properties for END POINT of DELETED Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 0)).toBe(connectedLine1Id);
    });
  });

  describe('Multiple Select 2 points in length run via BOX IN then DELETE then verify annotation properties', () => {
    const connectedLine1Id = _stateHandler.GetAnnotationPropertyValue('id', 1, 1);

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
      ];
      const yArray = [
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord400,
        CoordinatesResources.YCoord400,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.BoxInAnnotationsModify(390, 410, 290, 410, 'Delete');
    });

    it('should verify annotation properties for START POINT of DELETED Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 0, 0)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 0, 0)).toBe(connectedLine1Id);
    });

    it('should verify annotation properties for CONNECTED SEGMENT of DELETED Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 1)).toBe(25.56);
    });

    it('should verify annotation properties for END POINT of DELETED Length Annotation', async () => {
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 2, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 2, 0)).toBe(connectedLine1Id);
    });
  });

  describe('Multiple Select via Double Click then DELETE entire run then verify toaster', () => {

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.DoubleClickAnnotationModify(500, 100, 'Delete');
    });

    it('should Delete multiple selected length annotation then verify green toaster', async () => {
        expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});
