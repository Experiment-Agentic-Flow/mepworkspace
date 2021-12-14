import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Perform ADD TO RUN for existing Manual Count Annotation and verify annotation side panel properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    const xArray = [CoordinatesResources.XCoord85];
    const yArray = [CoordinatesResources.YCoord85];

    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw 2 manual counted points via Add to Run and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord150];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

      await new ContextMenuHelper().LaunchContextMenuAtLocationClickMenuOption('SingleClick',85, 85, 'addToRun');
      await _annotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
      await _annotationHelper.endRun();
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(150, 85);
    });

    it('should verify annotation properties side panel for the two points placed via Add to Run', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('3 of 3');
    });
  });
});
