import { browser } from 'protractor/built';
import { AddersPage } from '../../page-models/adders.page';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolbar.page';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Length run with ADDERS and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _canvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  const _canvasNavigationToolbarPage = new CanvasNavigationToolbarPage();
  const _stateHandler = new StateHandler();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const DefaultAdderValue = '5'
  const AdderValue = ['10', '20', '30', '40', '50'];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new UserSettingsHelper().NavigateToUserSettingsSelectVerticalLengthTypeReturnToCanvas('Adders', DefaultAdderValue);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Launch Adders mode and verify default value shown', () => {
    beforeAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('length');
      await _annotationHelper.moveMouseToSpecificXYCoordRightClick(100,100);
      await _annotationHelper.pressSpacebar(); 
    });

    afterAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('length');
    });

    it('should verify default canvas adder value matches that defined in user settings', async () => {
      expect(await new AddersPage().GetTextAdderTextBox()).toBe('5')
    });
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
      await _annotationHelper.mouseMoveToXYCoordClick(100, 100);
    });

    it('should verify same ADDER value is applied to each point in length run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 0)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 2)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 4)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 6)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 0, 8)).toBe(20);
      // Total Length
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('133.32 ft');
      // Total Count
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('5 of 5');
      // Total Segments
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('4 of 4');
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
      await _annotationDrawHelper.DrawLengthRunWithAdders(xArray, yArray, AdderValue, true, xAddersArray, yAddersArray);
      await _annotationHelper.mouseMoveToXYCoordClick(500, 200);
      await browser.sleep(500);
    });

    it('should verify unique ADDER value is applied to each point in length run', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 2)).toBe(10);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 6)).toBe(20);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 10)).toBe(30);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 14)).toBe(40);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 1, 18)).toBe(50);
      // Total Length
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('238.81 ft');
      // Total Count
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('10 of 10');
      // Total Segments
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('9 of 9');
    });
  });

  describe('Draw a multiple segment run with same adder value placed on each point via Context Menu', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
      ];
      const yArray = [
        CoordinatesResources.YCoord500,
        CoordinatesResources.YCoord500,
        CoordinatesResources.YCoord500,
        CoordinatesResources.YCoord500,
        CoordinatesResources.YCoord500,
      ];

      await _canvasNavigationToolbarPage.ClickCanvasNavigationToolbarButton('actualSize');
      await _annotationDrawHelper.DrawLengthRunWithAdderContextMenu(50, xArray, yArray);
      await _annotationHelper.mouseMoveToXYCoordClick(500, 500);
    });

    it('should verify same ADDER value is applied to each point in length run via Context Menu', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 2, 0)).toBe(50);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 2, 2)).toBe(50);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 2, 4)).toBe(50);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 2, 6)).toBe(50);
      expect(await _stateHandler.GetAnnotationPropertyValue('adder', 2, 8)).toBe(50);
      // Total Length
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('283.32 ft');
      // Total Count
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('5 of 5');
      // Total Segments
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('4 of 4');
    });
  });
});
