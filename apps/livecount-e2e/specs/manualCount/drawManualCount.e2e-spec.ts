import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Draw Manual Count annotation and verify annotation properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();

  const projectName = 'LCC Automation'
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Draw a 3 point manual count annotation group and verify annotation properties with the check box of Include in Count selected', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord100, CoordinatesResources.XCoord150];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);
    });

    it('should draw 3 point manual count annotation group - verify details Type Annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Count');
    });
  
    it('should draw 3 point manual count annotation group - verify details User from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
    });
  
    it('should draw 3 point manual count annotation group - verify details Total Length from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationLengthCount()).toBe('3 of 3');
    });
  }); 

  describe('Draw a 3 point manual count annotation group and verify annotation properties with the check box of Include in Count deselected', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord85, CoordinatesResources.XCoord100, CoordinatesResources.XCoord150];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await _annotationSidePanelPage.ClickCloseAnnotationSidePanel();
      await new AnnotationDrawHelper().DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.mouseMoveToXYCoordClick(xArray[0], yArray[0]);

    });

    it('should draw 3 point manual count annotation group - verify details Type Annotation from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationType()).toBe('Count');
    });
  
    it('should draw 3 point manual count annotation group - verify details User from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
    });
  
    it('should draw 3 point manual count annotation group - verify details Total Length from annotation properties', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsAnnotationLengthCount()).toBe('2 of 3');
    });
  });

});
