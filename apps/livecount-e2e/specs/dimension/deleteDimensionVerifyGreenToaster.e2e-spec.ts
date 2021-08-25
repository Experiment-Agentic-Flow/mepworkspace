import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Delete Dimension annotation and verify green toaster', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _toastMessagePage = new ToastMessagePage();

  beforeAll(async () => {
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/8" = 1\'';

    await new CreateEstimateHelper().CreateNewEstimateSetActiveDrawingScaleCanvas(drawingName, scale);
    await browser.sleep(1500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Delete Dimension with Shift Delete - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord495, CoordinatesResources.XCoord500];
      const yArray = [CoordinatesResources.YCoord500, CoordinatesResources.YCoord595];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray);
      await _annotationHelper.deleteAnnotationWithDeleteKey(495, 500);
    });
    
    it('should Delete dimension by shift delete keys - verify green toaster', () => {
    expect( _toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Delete Dimension with Delete - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord695, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord600, CoordinatesResources.YCoord695];
  
      await _annotationDrawHelper.DrawAnyBasicAnnotation('dimension', 'click', xArray, yArray);
      await _annotationHelper.deleteAnnotationWithDeleteKey(695, 700);
    });
    
    it('should Delete dimension by delete key - verify green toaster', async() => {
    expect( _toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});