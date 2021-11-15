import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { NoteHelper } from '../../helpers/note/note.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Note Annotation and verify annotation properties', () => {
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

  describe('Copy Paste Note Annotation SAME DRAWING via Context Menu and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
    const groupIdSource = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
    const idSource = _stateHandler.GetAnnotationPropertyValue('id', 0, 0);

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord200];
      const xEmptySpace = [CoordinatesResources.XCoord85];
      const yEmptySpace = [CoordinatesResources.YCoord85];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
      await browser.sleep(1000);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 200, 200, 'copy');
      await new AnnotationHelper().moveMouseToXYCoordsLeftClick(xEmptySpace, yEmptySpace);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 500, 200, 'paste');
      await browser.sleep(500);
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).not.toBe(groupIdSource);
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('stickyNote');
    });

    it('should verify annotation ID property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).not.toBe(idSource);
    });

    it('should verify annotation TEXT property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('text', 1, 0)).toBe('Enter your note');
    });

    it('should verify annotation TYPE property for Pasted Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('stickyNote');
    });
  });

  describe('Copy Paste Note Annotation on DIFFERENT DRAWING with DIFFERENT SCALE via Shortcut Key and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 2);

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord500]

      await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
      await browser.sleep(1000);
      await new NoteHelper().SelectNoteUpdateNoteText(200, 500, 'Custom Text')
      await browser.sleep(1000);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 200, 500, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'');
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 300, 300, 'v');
      await browser.sleep(500);
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
    });

    it('should verify annotation GROUP ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBeDefined();
    });

    it('should verify annotation GROUP TYPE property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('stickyNote');
    });

    it('should verify annotation TEXT property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('text', 0, 0)).toBe('Custom Text');
    });

    it('should verify annotation ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined();
    });

    it('should verify annotation TYPE property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('stickyNote');
    });
  });
});
