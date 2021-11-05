import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolbar.page';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Length run with ADDERS and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _canvasNavigationToolbarPage = new CanvasNavigationToolbarPage();
  const _stateHandler = new StateHandler();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const AdderValue = ['10', '20', '30', '40', '50'];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw a multiple segment run with same adder value placed on each point', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];

      await _canvasNavigationToolbarPage.ClickCanvasNavigationToolbarButton('actualSize');
      await _annotationDrawHelper.DrawLengthRunWithAdders(xArray, yArray, AdderValue[1], false);
    });

    it('should verify same ADDER value is applied to each point in length run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 0)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 2)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 4)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 6)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 8)).toBe(20);
    });
  });

  describe('Draw a multiple segment run with unique adder value placed on each point', () => {
    beforeAll(async () => {
      const xAddersArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
      ];
      const yAddersArray = [
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.XCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
      ];
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
      ];
      const yArray = [
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
      ];

      await _canvasNavigationToolbarPage.ClickCanvasNavigationToolbarButton('actualSize');
      await _annotationDrawHelper.DrawLengthRunWithAdders(
        xArray,
        yArray,
        AdderValue,
        true,
        xAddersArray,
        yAddersArray,
        4
      );
    });

    it('should verify unique ADDER value is applied to each point in length run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 2)).toBe(10);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 6)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 10)).toBe(30);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 14)).toBe(40);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 18)).toBe(50);
    });
  });
});
