import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Split Unlinked Length Annotation then verify annotation properties', () => {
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

  describe('Split Length Annotation on Point then verify each resulting annotation group', () => {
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

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', CoordinatesResources.XCoord300, CoordinatesResources.YCoord100, 'split');
      await browser.sleep(500);
    });

    it('should verify annotation side panel properties for 3 point run created via split on point', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(100, 100);

        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('21.41 ft');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('3 of 3');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('2 of 2');
    });

    it('should verify annotation side panel properties for 4 point run created via split on point', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(600, 100);
        
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('33.24 ft');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('4 of 4');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('3 of 3');
    });
  });

  describe('Split Length Annotation on Segment then verify each resulting annotation group', () => {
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
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
        CoordinatesResources.YCoord200,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', CoordinatesResources.XCoord450, CoordinatesResources.YCoord200, 'split');
      await browser.sleep(500);
    });

    it('should verify annotation side panel properties for 5 point run created via split on point', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(100, 200);

        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('38.03 ft');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('5 of 5');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('4 of 4');
    });

    it('should verify annotation side panel properties for 3 point run created via split on point', async () => {
        await _annotationHelper.mouseMoveToXYCoordClick(600, 200);
        
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('16.62 ft');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('3 of 3');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('2 of 2');
    });
  });
});
