import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Polygon Workspace Annotation and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _contextMenuHelper = new ContextMenuHelper();
  const _copyPasteHelper = new CopyPasteHelper();
  const _workspaceHelper = new WorkspaceHelper();

  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';
  const distance = 15;

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Copy Paste Polygon Workspace Annotation with DEFAULT properties on SAME DRAWING via Context Menu and verify properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord900,
        CoordinatesResources.XCoord1200,
        CoordinatesResources.XCoord1200,
        CoordinatesResources.XCoord900,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord150,
        CoordinatesResources.YCoord150,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 1000, 100, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 700, 100, 'paste');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(700, 100);
    });

    it('should verify annotation side panel properties for Pasted Annotation with DEFAULT properties on Same Drawing', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('Polygon Workspace 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('1/8" = 1\'');
    });
  });

  describe('Copy Paste Polygon Workspace Annotation with CUSTOM properties on SAME DRAWING via Context Menu and verify properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord900,
        CoordinatesResources.XCoord1200,
        CoordinatesResources.XCoord1200,
        CoordinatesResources.XCoord900,
      ];
      const yArray = [
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', '1/16" = 1\'');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 1000, 250, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 700, 250, 'paste');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(700, 250);
    });

    it('should verify annotation side panel for Pasted Annotation with CUSTOM properties on Same Drawing', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('Polygon Workspace 3');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('1/16" = 1\'');
    });
  });

  describe('Copy Paste Polygon Workspace Annotation with CUSTOM name and CALIBRATED scale on SAME DRAWING via Context Menu and verify properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord900,
        CoordinatesResources.XCoord1200,
        CoordinatesResources.XCoord1200,
        CoordinatesResources.XCoord900,
      ];
      const yArray = [
        CoordinatesResources.YCoord350,
        CoordinatesResources.YCoord350,
        CoordinatesResources.YCoord400,
        CoordinatesResources.YCoord400,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 1000, 350, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 700, 350, 'paste');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(700, 350);
    });

    it('should verify annotation side panel for Pasted Annotation with CUSTOM name and CALIBRATED scale on Same Drawing', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('Polygon Workspace 4');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('0.28" = 1\'');
    });
  });

  describe('Copy Paste Polygon Annotation with DEFAULT properties on DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord300,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord150,
        CoordinatesResources.YCoord150,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('default');
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 350, 100, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'');
      await browser.sleep(500);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 350, 100, 'v');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(350, 100);
    });

    it('should verify annotation side panel properties for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('Polygon Workspace 1');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('1/8" = 1\'');
    });
  });

  describe('Copy Paste Polygon Annotation with CUSTOM properties on DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord300,
      ];
      const yArray = [
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
      ];

      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 1');
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', '1/16" = 1\'');
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 350, 250, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3');
      await browser.sleep(500);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 350, 250, 'v');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(350, 250);
    });

    it('should verify annotation side panel properties for Pasted Annotation with CUSTOM properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('Polygon Workspace 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('1/16" = 1\'');
    });
  });

  describe('Copy Paste Polygon Annotation with CUSTOM name and CALIBRATED scale on DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord300,
      ];
      const yArray = [
        CoordinatesResources.YCoord350,
        CoordinatesResources.YCoord350,
        CoordinatesResources.YCoord400,
        CoordinatesResources.YCoord400,
      ];

      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 1');
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygonWorkspace', 'click', xArray, yArray, true);
      await _workspaceHelper.DefineWorkspaceOnCreation('custom', 'customPolyWS', 'Calibrated');
      await _workspaceHelper.CalibrateScaleWorkspace(distance, xArray, yArray);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 350, 350, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3');
      await browser.sleep(500);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 350, 350, 'v');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(350, 350);
    });

    it('should verify annotation side panel properties for Pasted Annotation with CUSTOM name and CALIBRATED on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon Workspace');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetValueAnnotationPropertiesDetailsWorkspaceName()).toBe('Polygon Workspace 3');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsWorkspaceScale()).toBe('0.09" = 1\'');
    });
  });

});
