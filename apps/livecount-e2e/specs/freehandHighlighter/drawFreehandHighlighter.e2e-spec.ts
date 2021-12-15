import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { Estimate } from '../../../hcui-e2e/common/data-setup/estimates/estimate';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Freehand Highlighter and verify annotation properties', () => {
  let _estimate: Estimate;
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _annotationHelper = new AnnotationHelper();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    _estimate = await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await browser.sleep(3000);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Verify annotation group properties for NON-DISCONNECTED Freehand Highlighter ', () => {

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord150, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('freehandHighlighter', 'clickAndDrag', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should draw NON-DISCONNECTED Freehand Highlighter annotation - verify details Type Annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsType()).toBe('Freehand Highlighter');
    });
  
    it('should draw NON-DISCONNECTED Freehand Highlighter annotation - verify details User from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUser()).toBe('LCC Protractor');
    });
  });

  describe('Verify annotation group properties for DISCONNECTED Freehand Highlighter', () => {
    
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

    it('should draw DISCONNECTED Freehand Highlighter annotation group - verify details Type Annotation from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsType()).toBe('Freehand Highlighter');
    });

    it('should draw DISCONNECTED Freehand Highlighter annotation goup - verify details User from annotation properties', async () => {
    expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUser()).toBe('LCC Protractor');
    });
  });

});
