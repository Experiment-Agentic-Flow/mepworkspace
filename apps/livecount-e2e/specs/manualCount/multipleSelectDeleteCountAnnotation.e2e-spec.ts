import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { MultipleAnnotationSelectHelper } from '../../helpers/multipleAnnotationSelect/multipleAnnotationSelect.helper';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and move Manual Count points then verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _multipleAnnotationSelectHelper = new MultipleAnnotationSelectHelper();
  const _toastMessagePage = new ToastMessagePage()

  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Multiple Select 2 points in Manual Count Point Group via CONTROL CLICK then DELETE then verify annotation properties', () => {

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.ControlClickAnnotationsModify(xArray, yArray, 'Delete');
      await browser.sleep(500);
    });

    it('should Delete multiple manual point annotations selected via CONTROL CLICK then verify green toaster', async () => {
        expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Multiple Select 2 points in Manual Count Point Group via BOX IN then DELETE then verify annotation properties', () => {

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
      ];
      const yArray = [
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.BoxInAnnotationsModify(390, 510, 290, 310, 'Delete');
      await browser.sleep(500);
    });

    it('should Delete multiple manual point annotations selected via BOX IN then verify green toaster', async () => {
        expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });

  describe('Multiple Select entire point group via DOUBLE CLICK then DELETE entire point group then verify annotation properties', () => {

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.DoubleClickAnnotationModify(500, 100, 'DELETE');
      await browser.sleep(500);
    });

    it('should Delete multiple manual point annotations selected via DOUBLE CLICK then verify green toaster', async () => {
        expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});
