import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Polygon Annotation and verify annotation side panel properties', () => {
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
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Copy Paste Polygon Annotation SAME DRAWING via Context Menu and verify side panel properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord150,
        CoordinatesResources.XCoord50,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 150, 150, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 300, 150, 'paste');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(310, 140);
    });

    it('should verify annotation Aside panel properties for Pasted Annotation on Same Drawing', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('12500.00 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('441.42 ft');
    });
  });

  describe('Copy Paste Polygon Annotation DIFFERENT DRAWING with DIFFERENT SCALE via ShortCut Key and verify properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord450,
        CoordinatesResources.XCoord500,
        CoordinatesResources.XCoord450,
        CoordinatesResources.XCoord300,
      ];
      const yArray = [
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord350,
        CoordinatesResources.YCoord400,
        CoordinatesResources.YCoord400,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 350, 350, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'');
      await browser.sleep(500);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 400, 400, 'v');
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(410, 390);
    });

    it('should verify annotation side panel properties for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Polygon');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('12500.00 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('441.42 ft');
    });
  });
});
