import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Length annotation and verify annotation properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Draw a Single Segment Length Run and verify properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord200];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await _annotationHelper.moveMouseToXYCoordLeftClick(85, 85);
      await browser.sleep(500);
    });

    it('should verify Annotation Side Panel properties for Single Segment Length Annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('115 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Draw a Two Segment Length Run and verify properties', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord350];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await _annotationHelper.moveMouseToXYCoordLeftClick(200, 100);
      await browser.sleep(500);
    });

    it('should verify Annotation Side Panel properties for Multiple Segment Length Annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('250 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('3 of 3');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('2 of 2');
    });
  });
});
