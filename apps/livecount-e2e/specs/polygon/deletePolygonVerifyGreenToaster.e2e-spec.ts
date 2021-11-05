import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Delete Polygon annotation and verify green toaster', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _toastMessagePage = new ToastMessagePage();
  const _contextMenuHelper = new ContextMenuHelper();

  beforeAll(async () => {
    const projectName = 'LCC Automation'
    const drawingName = 'AutoCountDrawingPDF.pdf';
    const scale = '1/8" = 1\'';

    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await browser.sleep(1500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Delete Polygon annotation with Shift Delete keys - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.deleteAnnotationWithShiftDelete(xArray[0], yArray[0]);
    });
    
    it('should Delete polygon annotation by shift delete keys - verify green toaster', () => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Delete Polygon annotation with Delete key - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArray = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];
  
      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.deleteAnnotationWithDeleteKey(xArray[0], yArray[0]);
    });
    
    it('should Delete polygon annotation by delete key - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Delete Polygon annotation with Right Click - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord900, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord1200, CoordinatesResources.XCoord900];
      const yArray = [CoordinatesResources.YCoord350, CoordinatesResources.YCoord350, CoordinatesResources.YCoord500, CoordinatesResources.YCoord500];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('polygon', 'click', xArray, yArray, true);
<<<<<<< HEAD
=======
      await browser.sleep(1000);
>>>>>>> develop
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', xArray[0], yArray[0], 'delete');
    });

    it('should Delete polygon annotation by right click - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});