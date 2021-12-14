import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Undo placed Manual Count Points in run and verify annotation side panel properties', () => {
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

  describe('Draw a 6 point manual count annotation group then Undo 3 points via Context Menu Undo', () => {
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

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await new ContextMenuHelper().LaunchContextMenuAtLocationClickUndo('SingleClick', 100, 100, 'undo', 3);
      await _annotationHelper.endRun();
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(85, 85);
    });

    it('should verify annotation side panel properties for annotation group modified during drawing by Undo', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('3 of 3');
    });
  });

  describe('Draw a 4 point manual count annotation group then Undo 2 points via Escape Key', () => {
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

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, false);
      await browser.sleep(500);
      await _annotationDrawHelper.UndoAnnotationDrawEscapeKey(2);
      await _annotationHelper.endRun();
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(85, 100);
    });

    it('should verify annotation side panel properties for annotation group modified during drawing by Undo', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('2 of 2');
    });
  });
});
