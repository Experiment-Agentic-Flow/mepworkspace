import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { ToastMessagePage } from '../../page-models/toastMessage.page';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Merge Two Unlinked Length Annotations and verify Annotation Properties Side Panel', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _contextMenuHelper = new ContextMenuHelper();
  const _toastMessagePage = new ToastMessagePage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Launch Merge Operation for Unlinked Length Annotation and Verify Blue Toaster Text', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 200, 85, 'merge');
    });

    afterAll(async () => {
        await _toastMessagePage.ClickCancelMergeAnnotationBlueToaster();
      });

    it('should verify blue merge toaster', async () => {
      expect(await _toastMessagePage.GetTextMergeAnnotationBlueToaster()).toBe('Select annotation to merge\nCancel');
    });
  });

  describe('Merge Unlinked Length into an Unlinked Manual Count and Verify toaster', () => {
    beforeAll(async () => {
      const xArrayLength = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArrayLength = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];
      const xArrayCount = [CoordinatesResources.XCoord500];
      const yArrayCount = [CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength, yArrayLength, true);
      await browser.sleep(500);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('manualCount', 'click', xArrayCount, yArrayCount, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 200, 150, 'merge');
      await _annotationHelper.moveMouseToXYCoordLeftClick(500, 150);
    });

    it('should verify yellow toaster thrown when merging length into count annotation', async () => {
        expect(await _toastMessagePage.GetTextYellowWarningToaster()).toBe('Merge cannot be completed. Select same annotation type to complete the merge.');
    });
  });

  describe('Merge Two Unlinked Length Annotations and verify annotation side panel properties', () => {
    beforeAll(async () => {
      const xArrayLength1 = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArrayLength1 = [CoordinatesResources.YCoord200, CoordinatesResources.YCoord200, CoordinatesResources.YCoord200];
      const xArrayLength2 = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArrayLength2 = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength1, yArrayLength1, true);
      await browser.sleep(500);
      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArrayLength2, yArrayLength2, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 300, 200, 'merge');
      await _annotationHelper.moveMouseToXYCoordLeftClick(100, 250);
    
      await browser.sleep(500);
      await _annotationHelper.moveMouseToXYCoordLeftClick(300, 250);
    });

    it('should verify annotation side panel for merged unlinked lengths', async () => {
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
        expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('33.32 ft');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('6 of 6');
        expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('4 of 5');
    });
  });

  describe('Merge a length Annotation into itself and verify toaster thrown', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 100, 300, 'merge');
      await _annotationHelper.moveMouseToXYCoordLeftClick(300, 300);

    });

    afterAll(async () => {
        await browser.sleep(3000);
        await _toastMessagePage.ClickCancelMergeAnnotationBlueToaster();
      });

    it('should verify yellow toaster when linked length merged into itself', async () => {
      expect(await _toastMessagePage.GetTextYellowWarningToaster()).toBe('Annotation cannot be merged with itself. Please select a different annotation to complete the merge.');
    });
  });
});
