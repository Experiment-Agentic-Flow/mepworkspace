import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Freehand Highlighter with Default Style and Layer and verify annotation properties', () => {
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _annotationHelper = new AnnotationHelper();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await browser.sleep(3000);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Verify Annotation Side Panel Properties for NON-DISCONNECTED Freehand Highlighter drawn with Default Style and Layer', () => {

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord150, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('freehandHighlighter', 'clickAndDrag', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should verify Annotation Side Panel Properties for NON-DISCONNECTED Freehand Highlighter drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Freehand Highlighter');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

  describe('Verify Annotation Side Panel Properties for DISCONNECTED Freehand Highlighter drawn with Default Style and Layer', () => {
    
    beforeAll(async () => {
      const xArray0 = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord500];
      const yArray0 = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];
      const xArray1 = [CoordinatesResources.XCoord300, CoordinatesResources.XCoord500];
      const yArray1 = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('freehandHighlighter', 'clickAndDrag', xArray0, yArray0, true);
      await _annotationHelper.moveMouseToXYCoordsLeftClick(xArray1, yArray1);
      await _annotationHelper.endRun();
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray0[0], yArray0[0]);
    });

    it('should verify Annotation Side Panel Properties for DISCONNECTED Freehand Highlighter drawn with Default Style and Layer', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Freehand Highlighter');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
    });
  });

});
