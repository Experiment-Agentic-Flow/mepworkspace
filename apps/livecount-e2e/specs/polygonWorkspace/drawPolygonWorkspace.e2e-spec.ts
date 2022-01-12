import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Polygon Workspace annotation with Default Style and Layer and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _workspaceHelper = new WorkspaceHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const distance = 15;

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw Polygon Workspace annotation with Default Style and Layer and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord150, CoordinatesResources.XCoord150, CoordinatesResources.XCoord85];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord100, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel DEFAULT Properties for Polygon Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('Polygon Workspace 1');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/8" = 1\'');
    });
  });

  describe('Draw Polygon Workspace annotation with Default Style and Layer and verify CUSTOM annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord250, CoordinatesResources.XCoord250, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200, CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];
      
      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', '1/16" = 1\'');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel CUSTOM Properties for Polygon Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('customPolyWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/16" = 1\'');
    });
  });

  describe('Draw Polygon Workspace annotation with Default Style and Layer and verify CUSTOM, CALIBRATED scale annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1000, CoordinatesResources.XCoord900];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150, CoordinatesResources.YCoord200, CoordinatesResources.YCoord250];
      
      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel CUSTOM, CALIBRATED scale Properties for Polygon Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('customPolyWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('0.07" = 1\'');
    });
  });

  describe('Draw a second Polygon Workspace annotation with Default Style and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord495, CoordinatesResources.XCoord550, CoordinatesResources.XCoord550, CoordinatesResources.XCoord495];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord595, CoordinatesResources.YCoord500];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel DEFAULT Properties for a second Polygon Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('Polygon Workspace 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/8" = 1\'');
    });
  });
});
