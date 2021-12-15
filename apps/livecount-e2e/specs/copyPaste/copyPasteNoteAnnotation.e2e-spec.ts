import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CanvasToolbarHelper } from '../../helpers/canvas/canvasToolBar.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CopyPasteHelper } from '../../helpers/copyPaste/copyPaste.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { NoteHelper } from '../../helpers/note/note.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Copy Paste Note Annotation and verify annotation properties', () => {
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

  describe('Copy Paste Note Annotation SAME DRAWING via Context Menu and verify properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord200];
      const xEmptySpace = [CoordinatesResources.XCoord85];
      const yEmptySpace = [CoordinatesResources.YCoord85];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('note', 'click', xArray, yArray, false);
      await browser.sleep(1000);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 200, 200, 'copy');
      await _annotationHelper.moveMouseToXYCoordsLeftClick(xEmptySpace, yEmptySpace);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 500, 200, 'paste');
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(500, 200);
    });

    it('should verify annotation side panel properties for Pasted Note Annotation on Same Drawing', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Note');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesNoteText()).toBe('Enter Your Note');
    });
  });

  describe('Copy Paste Note Annotation on DIFFERENT DRAWING with DIFFERENT SCALE via Shortcut Key and verify properties', () => {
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
      await _annotationHelper.moveMouseToXYCoordLeftClick(300, 300);
    });

    it('should verify annotation DRAWING ID property for Pasted Annotation on DIFFERENT Drawing with DIFFERENT SCALE', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Note');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesNoteText()).toBe('Custom Text');
    });
  });
});
