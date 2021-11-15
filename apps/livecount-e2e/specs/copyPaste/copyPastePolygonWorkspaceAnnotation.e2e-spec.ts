import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import { WorkspaceHelper } from '../../helpers/workspace/workspace.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Polygon Workspace Annotation and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _contextMenuHelper = new ContextMenuHelper();
  const _copyPasteHelper = new CopyPasteHelper();
  const _stateHandler = new StateHandler();
  const _workspaceHelper = new WorkspaceHelper();

  const projectName = 'LCC Automation'
  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';
  const distance = 15;

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Copy Paste Polygon Workspace Annotation with DEFAULT properties on SAME DRAWING via Context Menu and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
    const groupIdSource = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
    const idSource = _stateHandler.GetAnnotationPropertyValue('id', 0, 0);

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
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation with DEFAULT properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation with DEFAULT properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).not.toBe(groupIdSource);
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation with DEFAULT properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation ID property for Pasted Annotation with DEFAULT on properties Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).not.toBe(idSource);
    });

    it('should verify annotation TYPE property for Pasted Annotation with DEFAULT properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 1, 0)).toBe('Polygon Workspace 2');
    });
  });

  describe('Copy Paste Polygon Workspace Annotation with CUSTOM properties on SAME DRAWING via Context Menu and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 3);
    const groupIdSource = _stateHandler.GetAnnotationPropertyValue('groupId', 2, 0);
    const idSource = _stateHandler.GetAnnotationPropertyValue('id', 2, 0);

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
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation with CUSTOM properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 3, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation with CUSTOM properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 3, 0)).not.toBe(groupIdSource);
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation with CUSTOM properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 3, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation ID property for Pasted Annotation with CUSTOM properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 3, 0)).not.toBe(idSource);
    });

    it('should verify annotation TYPE property for Pasted Annotation with CUSTOM properties on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 3, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 3, 0)).toBe('Polygon Workspace 3');
    });
  });

  describe('Copy Paste Polygon Workspace Annotation with CUSTOM name and CALIBRATED scale on SAME DRAWING via Context Menu and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 5);
    const groupIdSource = _stateHandler.GetAnnotationPropertyValue('groupId', 4, 0);
    const idSource = _stateHandler.GetAnnotationPropertyValue('id', 4, 0);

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
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation with CUSTOM name and CALIBRATED scale on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 5, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation with CUSTOM name and CALIBRATED scale on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 5, 0)).not.toBe(groupIdSource);
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation with CUSTOM name and CALIBRATED scale on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 5, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation ID property for Pasted Annotation with CUSTOM name and CALIBRATED scale on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 5, 0)).not.toBe(idSource);
    });

    it('should verify annotation TYPE property for Pasted Annotation with CUSTOM name and CALIBRATED scale on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 5, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 5, 0)).toBe('Polygon Workspace 4');
    });
  });

  describe('Copy Paste Polygon Annotation with DEFAULT properties on DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 6);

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
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBeDefined();
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation ID property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined();
    });

    it('should verify annotation TYPE property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for Pasted Annotation with DEFAULT properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 0, 0)).toBe('Polygon Workspace 1');
    });
  });

  describe('Copy Paste Polygon Annotation with CUSTOM properties on DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 7);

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
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation with CUSTOM properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation with CUSTOM properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).toBeDefined();
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation with CUSTOM properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation ID property for Pasted Annotation with CUSTOM properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).toBeDefined();
    });

    it('should verify annotation TYPE property for Pasted Annotation with CUSTOM properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for Pasted Annotation with CUSTOM properties on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 1, 0)).toBe('Polygon Workspace 2');
    });
  });

  describe('Copy Paste Polygon Annotation with CUSTOM name and CALIBRATED scale on DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 8);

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
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation with CUSTOM name and CALIBRATED on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 2, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation with CUSTOM name and CALIBRATED on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 2, 0)).toBeDefined();
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation with CUSTOM name and CALIBRATED on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 2, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation ID property for Pasted Annotation with CUSTOM name and CALIBRATED on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 2, 0)).toBeDefined();
    });

    it('should verify annotation TYPE property for Pasted Annotation with CUSTOM name and CALIBRATED on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 2, 0)).toBe('polygonWorkspace');
    });

    it('should verify annotation Label property for Pasted Annotation with CUSTOM name and CALIBRATED on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('label', 2, 0)).toBe('Polygon Workspace 3');
    });
  });
});
