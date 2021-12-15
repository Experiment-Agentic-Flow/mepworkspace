import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Perform ADD TO RUN for existing Length Annotation and verify annotation side panel properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord100];
    const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await new AnnotationDrawHelper().DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw two additional segments via Add to Run and verify annotation side panel properties ', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord150];

      await new ContextMenuHelper().LaunchContextMenuAtLocationClickMenuOption('SingleClick', 100, 85, 'addToRun');
      await _annotationHelper.moveMouseToXYCoordsLeftClick(xArray, yArray);
      await _annotationHelper.endRun();
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(350, 150);
    });

    it('should annotation side panel properties following Add to Run performed on existing run', async () => {
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('278.48 ft');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('4 of 4');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('3 of 3');
    });
  });
});
