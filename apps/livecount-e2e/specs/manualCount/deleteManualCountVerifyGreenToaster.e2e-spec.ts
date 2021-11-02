import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Delete Manual Count annotation and verify green toaster', () => {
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

  describe('Delete Manual Count annotation with Shift Delete keys - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord85,
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord150,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await _annotationHelper.deleteAnnotationWithShiftDelete(xArray[0], yArray[0]);
      await browser.sleep(500);
    });
    
    it('should Delete manual count annotation by shift delete keys - verify green toaster', () => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Delete Manual Count annotation with Delete key - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord85,
        CoordinatesResources.XCoord100,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
      ];
  
      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await _annotationHelper.deleteAnnotationWithDeleteKey(xArray[0], yArray[0]);
      await _annotationHelper.deleteAnnotationWithDeleteKey(xArray[1], yArray[1]);
      await browser.sleep(500);
    });
    
    it('should Delete manual count annotation by delete key - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Delete Manual Count annotation with Right Click - verify green toaster', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord150,
        CoordinatesResources.XCoord200,
      ];
      const yArray = [
        CoordinatesResources.YCoord85,
        CoordinatesResources.YCoord85,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', xArray[0], yArray[0], 'delete');
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', xArray[1], yArray[1], 'delete');
      await browser.sleep(500);
    });

    it('should Delete manual count annotation by right click - verify green toaster', async() => {
    expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});