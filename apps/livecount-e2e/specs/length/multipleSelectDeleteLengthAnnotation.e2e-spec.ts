import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { MultipleAnnotationSelectHelper } from '../../helpers/multipleAnnotationSelect/multipleAnnotationSelect.helper';

import { ToastMessagePage } from '../../page-models/toastMessage.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and Delete Length run then verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _multipleAnnotationSelectHelper = new MultipleAnnotationSelectHelper();
  const _toastMessagePage = new ToastMessagePage();

  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Multiple Select 2 points in length run via CONTROL CLICK then DELETE then verify annotation properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
      ];
      const yArray = [
        CoordinatesResources.YCoord250,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord250,
        CoordinatesResources.YCoord100,
      ];
      const xSelectArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord300];
      const ySelectArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.ControlClickAnnotationsModify(xSelectArray, ySelectArray, 'Delete');
      await _annotationHelper.mouseMoveToXYCoordClick(400, 100);
    });

    it('should verify annotation properties for START POINT of DELETED Length Annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('266 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Multiple Select 2 points in length run via BOX IN then DELETE then verify annotation properties', () => {
    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
      ];
      const yArray = [
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord400,
        CoordinatesResources.YCoord400,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.BoxInAnnotationsModify(390, 410, 290, 410, 'Delete');
      await _annotationHelper.mouseMoveToXYCoordClick(500, 400);
    });

    it('should verify annotation properties for START POINT of DELETED Length Annotation', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('297.39 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('2 of 2');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('1 of 1');
    });
  });

  describe('Multiple Select via Double Click then DELETE entire run then verify toaster', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.DoubleClickAnnotationModify(500, 100, 'Delete');
    });

    it('should Delete multiple selected length annotation then verify green toaster', async () => {
        expect(_toastMessagePage.greenToasterVerified()).toBe('Successfully deleted');
    });
  });
});
