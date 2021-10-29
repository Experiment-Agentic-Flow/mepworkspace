import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { StateHandler } from '../../../hcui-e2e/common/handlers/state-handler';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Line Highlighter Annotation and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _contextMenuHelper = new ContextMenuHelper();
  const _copyPasteHelper = new CopyPasteHelper();
  const _stateHandler = new StateHandler();

  const projectName = 'LCC Automation';
  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Copy Paste Non-Disconnected Freehand Highlighter Annotation SAME DRAWING via Context Menu and verify properties', () => {
    const drawingId = _stateHandler.GetDrawingPropertyValue('id', 1);
    const groupIdSource = _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0);
    const connectedLineId = _stateHandler.GetAnnotationPropertyValue('id', 1, 1);

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('lineHighlighter', 'click', xArray, yArray, true);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('DoubleClick', 100, 100, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 300, 100, 'paste');
      await browser.sleep(1000);
    });

    it('should verify annotation properties for start point of Pasted Lined Highlighter Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 0)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).not.toBe(groupIdSource);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 0)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 0)).toBe('highlighterLine');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 0)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 0)).toBe('circle');
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 0, 0)).toBe('start');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 0, 0)).toBe(connectedLineId);
    });

    it('should verify annotation properties for line segment of Pasted Lined Highlighter Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 1)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).not.toBe(groupIdSource);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 1)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 1)).toBe('highlighterLine');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 1)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 1)).toBe('line');
    });

    it('should verify annotation properties for end point of Pasted Lined Highlighter Annotation on Same Drawing', async () => {
      expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 1, 2)).toBe(drawingId);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 2)).not.toBe(groupIdSource);
      expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 1, 2)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 1, 2)).toBe('highlighterLine');
      expect(await _stateHandler.GetAnnotationPropertyValue('id', 1, 2)).toBeDefined();
      expect(await _stateHandler.GetAnnotationPropertyValue('type', 1, 2)).toBe('circle');
      expect(await _stateHandler.GetAnnotationConnectionIds('attach', 1, 2, 0)).toBe('end');
      expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 1, 2, 0)).toBe(connectedLineId);
    });
  });

    describe('Copy Paste  Line Highlighter Annotation on DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
      const drawingId = _stateHandler.GetDrawingPropertyValue('id', 2);
      const connectedLineId = _stateHandler.GetAnnotationPropertyValue('id', 0, 1);

      beforeAll(async () => {
        const xArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
        const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];

        await _annotationDrawHelper.DrawAnyBasicAnnotation('lineHighlighter', 'click', xArray, yArray, true);
        await _copyPasteHelper.CopyPasteAtLocationShortcutKey('DoubleClick', 200, 200, 'c');
        await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'');
        await browser.sleep(500);
        await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick',400, 400, 'v');
        await browser.sleep(1000);
      });

      it('should verify annotation properties for start point of Pasted Lined Highlighter Annotation on Same Drawing', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 0)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 0)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 0)).toBe('highlighterLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 0)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 0)).toBe('circle');
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 0, 0)).toBe('start');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 0, 0)).toBe(connectedLineId);
      });
  
      it('should verify annotation properties for line segment of Pasted Lined Highlighter Annotation on Same Drawing', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 1)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 1)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 1)).toBe('highlighterLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 1)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 1)).toBe('line');
      });
  
      it('should verify annotation properties for end point of Pasted Lined Highlighter Annotation on Same Drawing', async () => {
        expect(await _stateHandler.GetAnnotationPropertyValue('drawingId', 0, 2)).toBe(drawingId);
        expect(await _stateHandler.GetAnnotationPropertyValue('groupId', 0, 2)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('groupType', 0, 2)).toBe('highlighterLine');
        expect(await _stateHandler.GetAnnotationPropertyValue('id', 0, 2)).toBeDefined();
        expect(await _stateHandler.GetAnnotationPropertyValue('type', 0, 2)).toBe('circle');
        expect(await _stateHandler.GetAnnotationConnectionIds('attach', 0, 2, 0)).toBe('end');
        expect(await _stateHandler.GetAnnotationConnectionIds('lineId', 0, 2, 0)).toBe(connectedLineId);
      });
    });
});
