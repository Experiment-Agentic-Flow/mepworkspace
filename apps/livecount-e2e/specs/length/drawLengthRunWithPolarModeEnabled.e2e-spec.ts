import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasPanZoomHelper } from '../../helpers/canvas/canvasPanZoom.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { UserSettingsHelper } from '../../helpers/graphicalTakeoffSettings/userSettings.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';


describe('Draw Length Run with Polar Mode enabled and verify annotation placement', () => {
  const _annotationHelper = new AnnotationHelper()
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage()
  const _userSettingsHelper = new UserSettingsHelper();
  const _canvasPanZoomHelper = new CanvasPanZoomHelper();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw length run with 7.5 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord100, 94];
     
      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(0);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, true);
      await _annotationHelper.mouseMoveToXYCoordClick(200, 100);
      await browser.sleep(500)
    });
    
    it('should select end point of 7.5 degree polar run and verify Annotation Properties Side Panel', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('115 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw length run with 15 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord100, 87];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(1);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, true);
      await _annotationHelper.moveMouseToSpecificXYCoordRightClick(350, 100);
      await browser.sleep(300)
    });
    
    it('should select end point of 15 degree polar run and verify Annotation Properties Side Panel', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('115 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw length run with 22.5 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord200, 181];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(2);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, true);
      await _annotationHelper.mouseMoveToXYCoordClick(200, 200);
      await browser.sleep(300)
    });
    
    it('should select end point of 22.5 degree polar run and verify Annotation Properties Side Panel ', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('115 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw length run with 30 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord200, 175];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(3);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, true);
      await _annotationHelper.mouseMoveToXYCoordClick(350, 200);
    });
    
    it('should select end point of 30 degree polar run and verify Annotation Properties Side Panel', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('115 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw length run with 45 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord300, 337];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(4);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize');
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, true);
      await _annotationHelper.mouseMoveToXYCoordClick(200, 300);
    });
    
    it('should select end point of 45 degree polar run and verify Annotation Properties Side Panel', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('115 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw length run with 90 degree polar angle and verify annotation end point placement', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord250, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord300, 400];

      await _userSettingsHelper.NavigateToUserSettingsSelectPolarAngleReturnToCanvas(5);
      await _canvasPanZoomHelper.CollapseAuditTrailClickCanvasNavigationToolBarButton('actualSize')
      await _annotationDrawHelper.DrawAnnotationWithPolarMode('length', xArray, yArray, true)
      await _annotationHelper.mouseMoveToXYCoordClick(350, 300);
    });
    
    it('should select end point of 90 degree polar run and verify Annotation Properties Side Panel ', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('115 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });
});
