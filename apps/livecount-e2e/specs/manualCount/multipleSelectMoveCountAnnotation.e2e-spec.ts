import { browser } from 'protractor/built';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { MultipleAnnotationSelectHelper } from '../../helpers/multipleAnnotationSelect/multipleAnnotationSelect.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Multiple select and move Manual Count points then verify annotation properties', () => {
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationHelper = new AnnotationHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _multipleAnnotationSelectHelper = new MultipleAnnotationSelectHelper();

  const drawingName = '4PagePDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'fitToWindow');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Multiple Select 2 points in Manual Count Point Group via CONTROL CLICK then MOVE then verify annotation properties', () => {

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord100,
        CoordinatesResources.XCoord200,
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
      ];
      const yArray = [
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
        CoordinatesResources.YCoord100,
      ];
      const xSelectArray = [CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const ySelectArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.ControlClickAnnotationsModify(xSelectArray, ySelectArray, 'Move', 200, 150, 100, 150);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(150, 150);
    });

    it('should verify annotation location properties for each moved point in CONTROL CLICK multiple selection', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('4 of 4');
    });
  });

  describe('Multiple Select 2 points in Manual Count Point Group via Box IN then MOVE then verify annotation properties', () => {

    beforeAll(async () => {
      const xArray = [
        CoordinatesResources.XCoord300,
        CoordinatesResources.XCoord400,
        CoordinatesResources.XCoord500,
        CoordinatesResources.XCoord600,
      ];
      const yArray = [
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
        CoordinatesResources.YCoord300,
      ];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.BoxInAnnotationsModify(390, 510, 290, 310, 'Move', 400, 450, 300, 650);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(450, 650);
    });

    it('should verify annotation location properties for each moved point in BOX IN multiple selection', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('4 of 4');
    });
  });

  describe('Multiple Select entire point group via DOUBLE CLICK then MOVE entire point group then verify annotation properties', () => {

    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord500, CoordinatesResources.XCoord600, CoordinatesResources.XCoord700];
      const yArray = [CoordinatesResources.YCoord100, CoordinatesResources.YCoord100, CoordinatesResources.YCoord100];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _multipleAnnotationSelectHelper.DoubleClickAnnotationModify(500, 100, 'Move', 700, 700, 100, 700);
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(700, 700);
    });

    it('should verify annotation location properties for Point Group moved in Double Click multiple selection', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Count');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('User: LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('3 of 3');
    });

  });
});
