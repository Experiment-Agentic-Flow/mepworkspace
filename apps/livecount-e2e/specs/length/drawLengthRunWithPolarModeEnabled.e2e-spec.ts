import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasPanZoomHelper } from '../../helpers/canvas/canvasPanZoom.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';


describe('Draw Length Run with Polar Mode enabled and verify annotation placement', () => {
  const _annotationHelper = new AnnotationHelper()
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage()
  const _userSettingsHelper = new UserSettingsHelper();
  const _canvasPanZoomHelper = new CanvasPanZoomHelper();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw length run with 7.5 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord100, 94];
     
      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(0);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun');
      await _annotationHelper.mouseMoveToXYCoordClick(200, 100);
      await browser.sleep(500)
    });
    
    it('should select end point of 7.5 degree polar run and verify Annotation Properties Side Panel is displayed', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });
  });

  describe('Draw length run with 15 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord100, 87];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(1);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun');
      await _annotationHelper.moveMouseToSpecificXYCoordRightClick(350, 100);
      await browser.sleep(300)
    });
    
    it('should select end point of 15 degree polar run and verify Annotation Properties Side Panel is displayed', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });
  });

  describe('Draw length run with 22.5 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord200, 181];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(2);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun');
      await _annotationHelper.mouseMoveToXYCoordClick(200, 200);
      await browser.sleep(300)
    });
    
    it('should select end point of 22.5 degree polar run and verify Annotation Properties Side Panel is displayed', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });
  });

  describe('Draw length run with 30 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord200, 175];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(3);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun');
      await _annotationHelper.mouseMoveToXYCoordClick(350, 200);
    });
    
    it('should select end point of 30 degree polar run and verify Annotation Properties Side Panel is displayed', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });
  });

  describe('Draw length run with 45 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord300, 337];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(4);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun');
      await _annotationHelper.mouseMoveToXYCoordClick(200, 300);
    });
    
    it('should select end point of 45 degree polar run and verify Annotation Properties Side Panel is displayed', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });
  });

  describe('Draw length run with 90 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord300, 400];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(5);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize')
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, 'endRun')
      await _annotationHelper.mouseMoveToXYCoordClick(350, 300);
    });
    
    it('should select end point of 90 degree polar run and verify Annotation Properties Side Panel is displayed', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelHeader()).toBe('Annotation');
    });
  });
});
