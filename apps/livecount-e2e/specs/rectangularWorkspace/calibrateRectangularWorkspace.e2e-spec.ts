import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Rectangular Workspace annotation with CALIBRATE SCALE and verify annotation properties', () => {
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

  describe('Draw Rectangular Workspace annotation with CALIBRATE SCALE and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArrayRectangularWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationHelper.moveMouseToXYCoordLeftClick(1010, 95);
    });

    fit('should verify annotation annotation side panel properties for placed Rectangular Workspace annotation with CALIBRATED SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('customRectWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('0.53" = 1\'');
    });
  });

  describe('Draw Length annotation in CALIBRATED Rectangular Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArrayRectangularWS = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord300];
      const xArrayLength = [CoordinatesResources.XCoord950, CoordinatesResources.XCoord1000];
      const yArrayLength = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength, yArrayLength, true);
      await _annotationHelper.moveMouseToXYCoordLeftClick(950, 200);
    });

    it('should verify annotation annotation side panel properties for Length annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('2.23 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw Rectangular annotation in CALIBRATED Rectangular Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200];
      const yArrayRectangularWS = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord600];
      const xArrayRectangular = [CoordinatesResources.XCoord950, CoordinatesResources.XCoord1000];
      const yArrayRectangular = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangle', 'clickAndDrag', xArrayRectangular, yArrayRectangular, false);
      await _annotationHelper.moveMouseToXYCoordLeftClick(950, 500);
    });

    it('should verify annotation annotation side panel properties for Rectangle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('8.21 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('12.05 ft');
    });
  });

  describe('Draw Circle annotation in CALIBRATED Circle Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord600];
      const yArrayRectangularWS = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord250];
      const xArrayCircle = [CoordinatesResources.XCoord450, CoordinatesResources.XCoord500];
      const yArrayCircle = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArrayCircle, yArrayCircle, false);
      await _annotationHelper.moveMouseToXYCoordLeftClick(450, 150);
    });

    it('should verify annotation annotation side panel properties for Circle annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Circle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('26.25 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('18.16 ft');
    });
  });

  describe('Draw Dimension annotation in CALIBRATED Rectangular Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500];
      const yArrayRectangularWS = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord500];
      const xArrayDimension = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord400];
      const yArrayDimension = [CoordinatesResources.YCoord400, CoordinatesResources.YCoord400];
      
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArrayDimension, yArrayDimension, false);
      await _annotationHelper.moveMouseToXYCoordLeftClick(400, 400);
    });

    it('should verify annotation annotation side panel properties for Dimension annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Dimension');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('2.64 ft');
    });
  });

  describe('Draw Polygon annotation in CALIBRATED Rectangular Workspace annotation and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayRectangularWS = [CoordinatesResources.XCoord350, CoordinatesResources.XCoord600];
      const yArrayRectangularWS = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord695];
      const xArrayPolygon = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450, CoordinatesResources.XCoord500];
      const yArrayPolygon = [CoordinatesResources.YCoord595, CoordinatesResources.YCoord595, CoordinatesResources.YCoord600];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArrayRectangularWS, yArrayRectangularWS, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArrayRectangularWS, yArrayRectangularWS);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArrayPolygon, yArrayPolygon, true);
      await _annotationHelper.moveMouseToXYCoordLeftClick(410, 595);
      await browser.sleep(1500);
    });

    it('should verify Area property for Polygon annotation drawn in CALIBRATED Rectangular Workspace annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('0.28 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('9.46 ft');
    });
  });
});
