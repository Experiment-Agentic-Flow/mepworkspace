import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Circle Annotation and verify annotation side panel properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _contextMenuHelper = new ContextMenuHelper();
  const _copyPasteHelper = new CopyPasteHelper();

  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs
  });

  describe('Copy Paste Circle Annotation SAME DRAWING via Context Menu and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord150];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 100, 100, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 400, 100, 'paste');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(110, 110);
    });

    it('should verify annotation side panel for Pasted Annotation on Same Drawing', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Circle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('17688.33 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('531.99 ft');
    });
  });

  describe('Copy Paste Circle Annotation DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify annotation side panel properties', () => { 
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord400];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('circle', 'clickAndDrag', xArray, yArray, false);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 300, 300, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'')
      await browser.sleep(500);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 500, 500, 'v');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(510, 510);
    });

    it('should verify annotation AREA property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Circle');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('17 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('5 ft');
    });
  });
});
