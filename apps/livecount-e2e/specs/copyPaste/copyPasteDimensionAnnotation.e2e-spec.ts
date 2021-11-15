import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Dimension Annotation and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _contextMenuHelper = new ContextMenuHelper();
  const _copyPasteHelper = new CopyPasteHelper();
  const _stateHandler = new StateHandler();

  const projectName = 'LCC Automation'
  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Copy Paste Dimension Annotation SAME DRAWING via Context Menu and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
    const groupIdSource = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
    const idSource = _stateHandler.GetAnnotationPropertyValue('id', 0, 0);

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 100, 100, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 500, 100, 'paste');
      await browser.sleep(500);
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 1)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).not.toBe(groupIdSource);
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 1)).toBe('dimensionLine');
    });

    it('should verify annotation ID property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 1)).not.toBe(idSource);
    });

    it('should verify annotation Length property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 1, 1)).toBe(11.43);
    });

    it('should verify annotation TYPE property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 1)).toBe('line');
    });
  });

  describe('Copy Paste Dimension Annotation on DIFFERENT DRAWING with DIFFERENT SCALE via Shortcut Key and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 2);

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord500];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray, false);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 200, 500, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'');
      await browser.sleep(500);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 300, 300, 'v');
      await browser.sleep(500);
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBeDefined();
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('dimensionLine');
    });

    it('should verify annotation Length property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('length', 0, 1)).toBe(68.57);
    });

    it('should verify annotation ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).toBeDefined();
    });

    it('should verify annotation TYPE property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('line');
    });
  });
});
