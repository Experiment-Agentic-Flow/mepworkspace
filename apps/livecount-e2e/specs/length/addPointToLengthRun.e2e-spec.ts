import { browser } from 'protractor/built';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import { AnnotationDrawHelper } from '../../helpers/annotationDraw/annotationDraw.helper';
import { AnnotationSidePanelPage } from '../../page-models/annotationSidePanel.page';
import { ContextMenuHelper } from '../../helpers/contextMenu/contextMenu.helper';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Add a Point to an existing Length Annotation and verify annotation side panel properties', () => {
  const _annotationHelper = new AnnotationHelper();
  const _annotationDrawHelper = new AnnotationDrawHelper();
  const _annotationSidePanelPage = new AnnotationSidePanelPage();
  const _contextMenuHelper = new ContextMenuHelper();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Insert Point into a length run and verify annotation properties side panel', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord85, CoordinatesResources.YCoord85, CoordinatesResources.YCoord85];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 250, 85, 'addPoint');
      await _annotationHelper.moveMouseToXYCoordLeftClick(400, 85);
      await _annotationHelper.moveMouseToXYCoordLeftClick(250, 85);
    });

    it('should verify quantites on annotation properties side panel following insert of point', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('16.67 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('4 of 4');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('3 of 3');
    });
  });

  describe('Insert Point into a length run and move that point then verify annotation properties side panel', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord150, CoordinatesResources.YCoord150, CoordinatesResources.YCoord150];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 150, 150, 'addPoint');
      await _annotationHelper.moveMouseToXYCoordLeftClick(400, 150);
      await _annotationHelper.clickAndDragMouseFromOneLocationToAnother(150, 150, 150, 200);
      await _annotationHelper.moveMouseToXYCoordLeftClick(150, 200);
    });

    it('should verify quantites on annotation properties side panel following move of inserted point', async () => {
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelStyleDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePaneLayerDropdown()).toBe('Default');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsLengthCount()).toBe('Length');
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesDetailsUserName()).toBe('LCC Protractor');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(1)).toBe('20.11 ft');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(2)).toBe('4 of 4');
      expect(await _annotationSidePanelPage.GetTextAnnotationSidePanelQuantityByIndex(3)).toBe('3 of 3');
    });
  });

  describe('Insert Point into a length where previous point is Uncounted then verify annotation properties side panel', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord250, CoordinatesResources.YCoord250, CoordinatesResources.YCoord250];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.MoveToLocationShiftClick(200, 250);
      await browser.sleep(500);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 250, 250, 'addPoint');
      await _annotationHelper.moveMouseToXYCoordLeftClick(400, 250);
      await _annotationHelper.moveMouseToXYCoordLeftClick(250, 250);
    });

    it('should verify Is Counted checkbox following insert of point', async () => {
      expect(await _annotationSidePanelPage.checkboxIncludeInCount.isSelected()).toBe(false);
    });
  });

  describe('Insert Point into a length where previous point contains Point Text then verify annotation properties side panel', () => {
    beforeAll(async () => {
      const xArray = [CoordinatesResources.XCoord100, CoordinatesResources.XCoord200, CoordinatesResources.XCoord300];
      const yArray = [CoordinatesResources.YCoord300, CoordinatesResources.YCoord300, CoordinatesResources.YCoord300];

      await _annotationDrawHelper.DrawAnyBasicAnnotation('length', 'click', xArray, yArray, true);
      await browser.sleep(1000);
      await _annotationHelper.moveMouseToXYCoordLeftClick(100, 300);
      await _annotationSidePanelPage.SendKeysAnnotationPropertiesPointText('LCC');
      await browser.sleep(5000);
      await _contextMenuHelper.LaunchContextMenuAtLocationClickMenuOption('SingleClick', 150, 300, 'addPoint');
      await _annotationHelper.moveMouseToXYCoordLeftClick(400, 300);
      await _annotationHelper.moveMouseToXYCoordLeftClick(150, 300);
    });

    it('should verify Is Counted checkbox following insert of point', async () => {
      await browser.sleep(5000);
      expect(await _annotationSidePanelPage.GetTextAnnotationPropertiesPointText()).toBe('LCC');
    });
  });
});
