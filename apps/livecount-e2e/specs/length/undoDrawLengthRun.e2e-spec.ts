import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Undo placed Length Segments and Points in run and verify annotation properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize')
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw a 6 point 5 Segment Length Run group then Undo 4 points and 4 segments via Context Menu Undo', () => {

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord85,
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord150,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord250,
        CoordinatesResources.XCoord300,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await new ContextMenuHelper().LaunchContextMenuAtLocationClickUndo('SingleClick', 100, 100, 'undo', 4);
      await _annotationHelper.endRun();
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(85, 85);
    });

    it('should verify annotation side panel properties for Length Run following Undo', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('15 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw a 4 point 3 Segment Length Run group then Undo 2 points and 2 segments via Context Menu Undo', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord85,
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord150,
        CoordinatesResources.XCoord200,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await _annotationDrawHelper.UndoAnnotationDrawEscapeKey(2);
      await _annotationHelper.endRun();
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(85, 100);
    });

    it('should verify annotation side panel properties for Length Run following undo', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('15 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });
});
