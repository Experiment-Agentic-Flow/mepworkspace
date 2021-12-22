import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Manual Count annotation with Default Style and Layer and verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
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

  describe('Draw a 3 point manual count annotation group with Default Style and Layer and verify annotation properties with the checkbox of Include in Count SELECTED', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord100, CoordinatesResources.XCoord150];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel Properties for Manual Count annotation group drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationLengthCount()).toBe('3 of 3');
    });
  }); 

  describe('Draw a 3 point manual count annotation group with Default Style and Layer and verify annotation properties with the checkbox of Include in Count DESELECTED', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord100, CoordinatesResources.XCoord150];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
      await browser.sleep(500);
      await _annotationSidePanelPage.ClickCheckboxIncludeInCount();
      await browser.sleep(500);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[1], yArray[1]);
    });

    it('should verify Annotation Side Panel Properties for Manual Count annotation group drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationLengthCount()).toBe('2 of 3');
    });
  });
});
