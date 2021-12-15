import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Polygon Workspace annotation with CALIBRATE SCALE and verify annotation side panel properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _workspaceHelper = new WorkspaceHelper();
  const distance = 15;

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
      await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw Polygon Workspace annotation with CALIBRATE SCALE and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayPolygonWS = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1000];
      const yArrayPolygonWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArrayPolygonWS, yArrayPolygonWS, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayPolygonWS, yArrayPolygonWS);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(1010, 95);
    });

    it('should verify annotation side panel for placed Polygon Workspace annotation with CALIBRATED SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('customPolyWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('0.50" = 1\'');
    });
  });

  describe('Draw Length annotation in CALIBRATED Polygon Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayPolygonWS = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArrayPolygonWS = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];
      const xArrayLength = [CoordinatesResources.XCoord950, CoordinatesResources.XCoord1000];
      const yArrayLength = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArrayPolygonWS, yArrayPolygonWS, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayPolygonWS, yArrayPolygonWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength, yArrayLength, true);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(950, 200);
    });

    it('should verify annotation side panel for Length annotation drawn in CALIBRATED Polygon Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('2.49 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw Rectangular annotation in CALIBRATED Polygon Workspace annotation and verify annotation properties', () => {
    beforeAll(async () => {
      const xArrayPolygonWS = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArrayPolygonWS = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord400, CoordinatesResources.YCoord600, CoordinatesResources.YCoord600];
      const xArrayRectangular = [CoordinatesResources.XCoord950, CoordinatesResources.XCoord1000];
      const yArrayRectangular = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArrayPolygonWS, yArrayPolygonWS, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayPolygonWS, yArrayPolygonWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArrayRectangular, yArrayRectangular, true);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(960, 510);
    });

    it('should verify annotation side panel for Rectangle annotation drawn in CALIBRATED Polygon Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('11.82 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('14.46 ft');
    });
  });

  describe('Draw Circle annotation in CALIBRATED Polygon Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayPolygonWS = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500, CoordinatesResources.XCoord500, CoordinatesResources.XCoord300];
      const yArrayPolygonWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];
      const xArrayCircle = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450];
      const yArrayCircle = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArrayPolygonWS, yArrayPolygonWS, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayPolygonWS, yArrayPolygonWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArrayCircle, yArrayCircle, true);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(400, 150);
    });

    it('should verify annotation side panel for Circle annotation drawn in CALIBRATED Polygon Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Circle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('65.12 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('28.61 ft');
    });
  });

  describe('Draw Dimension annotation in CALIBRATED Polygon Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayPolygonWS = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500, CoordinatesResources.XCoord500, CoordinatesResources.XCoord300];
      const yArrayPolygonWS = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300, CoordinatesResources.YCoord500, CoordinatesResources.YCoord500];
      const xArrayDimension = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord400];
      const yArrayDimension = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord400];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArrayPolygonWS, yArrayPolygonWS, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayPolygonWS, yArrayPolygonWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArrayDimension, yArrayDimension, true);
      await browser.sleep(1500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(350, 400);
    });

    it('should verify annotation side panel for Dimension annotation drawn in CALIBRATED Polygon Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Dimension');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('3.74 ft');
    });
  });

  describe('Draw Polygon annotation in CALIBRATED Polygon Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayPolygonWS = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500, CoordinatesResources.XCoord500, CoordinatesResources.XCoord300];
      const yArrayPolygonWS = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord500, CoordinatesResources.YCoord695, CoordinatesResources.YCoord695];
      const xArrayPolygon = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450, CoordinatesResources.XCoord350];
      const yArrayPolygon = [CoordinatesResources.YCoord595, CoordinatesResources.YCoord595, CoordinatesResources.YCoord695];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArrayPolygonWS, yArrayPolygonWS, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayPolygonWS, yArrayPolygonWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArrayPolygon, yArrayPolygon, true);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(410, 605);
    });

    it('should verify annotation side panel for Polygon annotation drawn in CALIBRATED Polygon Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('13.99 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('22.68 ft');
    });
  });  
});