import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Rectangular Workspace annotation with Default Style and Layer and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _workspaceHelper = new WorkspaceHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const distance = 15;

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await browser.sleep(3000);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw Rectangular Workspace annotation with Default Style and Layer and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord500];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel DEFAULT Properties for Rectangular Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('Workspace 1');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/8" = 1\'');
    });
  });

  describe('Draw Rectangular Workspace annotation with Default Style and Layer and verify CUSTOM annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord200];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', '1/16" = 1\'');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('hould verify Annotation Side Panel CUSTOM Properties for Rectangular Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('customRectWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/16" = 1\'');
    });
  });

  describe('Draw Rectangular Workspace annotation with Default Style and Layer and verify CUSTOM, CALIBRATED scale annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord1000, CoordinatesResources.XCoord1200];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord400];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customRectWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel CUSTOM, CALIBRATED scale Properties for Rectangular Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('customRectWS');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('0.56" = 1\'');
    });
  });

  describe('Draw a second Rectangular Workspace annotation with Default Style and Layer and verify DEFAULT annotation properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord550, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord200];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('rectangularWorkspace', 'clickAndDrag', xArray, yArray, false);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel DEFAULT Properties for a second Rectangular Workspace drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Rectangular Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsName()).toBe('Workspace 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsScale()).toBe('1/8" = 1\'');
    });
  }); 
});
