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

describe('Copy Paste Manual Count Annotation and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _contextMenuHelper = new ContextMenuHelper();
  const _copyPasteHelper = new CopyPasteHelper();

  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Copy Paste Manual Count Annotation SAME DRAWING via Context Menu and verify properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85];
      const yArray = [CoordinatesResources.YCoord85];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 85, 85, 'copy');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 200, 85, 'paste');
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(200, 85);
    });

    it('should verify annotation property for Pasted Annotation on Same Drawing', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('1 of ');
    });
  });

  describe('Copy Paste Manual Count Annotation on DIFFERENT DRAWING with DIFFERENT SCALE via Shortcut Key and verify properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100];
      const yArray = [CoordinatesResources.YCoord85]

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 100, 85, 'c');
      await new CanvasToolbarHelper().SelectNewDrawingSetScale('4PagePDF Page 3', '1/16" = 1\'');
      await _copyPasteHelper.CopyPasteAtLocationShortcutKey('SingleClick', 250, 85, 'v');
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(250, 85);
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('1 of 1');
    });
  });
});
