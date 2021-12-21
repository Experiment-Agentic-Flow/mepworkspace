import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and move Manual Count points then verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage()
  const _contextMenuHelper = new ContextMenuHelper

  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Multiple Select 4 points in 6 point Manual Count Annotation Group via Box in then SPLIT then verify annotation properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
        CoordinatesResources.XCoord600,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await _annotationHelper.clickAndDragMouseFromOneLocationToAnother(90, 410, 90, 110);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', CoordinatesResources.XCoord100, CoordinatesResources.YCoord100, 'split');
      await browser.sleep(500);
    });

    it('should verify annotation 4 point manual count annotation group resulting from split', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(100, 100);

        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('4 of 4');
    });

    it('should verify annotation 2 point manual count annotation group resulting from split', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(600, 100);
        
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('2 of 2');
    });
  });
});
