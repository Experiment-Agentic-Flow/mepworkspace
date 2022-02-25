import { browser } from 'protractor/built';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { AutoCountHelper } from '../../helpers/autoCount/autoCount.helper';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CreateJobHelper } from '../../helpers/estimate/createJob.helper';
import { DeleteJobHelper } from '../../helpers/estimate/deleteJob.helper';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolbar.page';
import { AnnotationHelper } from '../../../../common_e2e_files/utils/annotationHelper.util';
import * as CoordinatesResources from '../../resources/autoCount/autoCountCoordinates.resources.json';

describe('Run Secondary Auto Count with original rotation and varying confidence from Primary Auto Count then verify name and count returned on annotation side panel', () => {
  const _autoCountHelper = new AutoCountHelper();
  const _autoCountPage = new AutoCountPage();
  const _annotationHelper = new AnnotationHelper();
  const _canvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();
  const _canvasNavigationToolbarPage = new CanvasNavigationToolbarPage();

  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArrayPrimary = [CoordinatesResources.A1XStart325, CoordinatesResources.A1XEnd360];
  const yArrayPrimary = [CoordinatesResources.A1YStart290, CoordinatesResources.A1YEnd350];
  const xArraySecondary = [CoordinatesResources.A1XStart790, CoordinatesResources.A1XEnd860];
  const yArraySecondary = [CoordinatesResources.A1YStart300, CoordinatesResources.A1YEnd360];
  const autoCountSecondarySearchIndex = 0;

  beforeAll(async () => {
    await new CreateJobHelper().CreateNewJobWithScaledDrawing(drawingName, scale, 'actualSize');
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new DeleteJobHelper().DeleteAllJobs();
  });

  describe('Verify name and count returned on side panel for secondary search on A1 with Original Rotation at 70 percent confidence from primary search on A1 area with Original Rotation at 90 percent confidence', () => {
    const primarySearchName = 'Primary A1 Original 90%';
    const secondarySearchName = 'Secondary A1 Original 70%';
    const autoCountPrimarySearchIndex = 0;

    beforeAll(async () => {
      await _autoCountHelper.CreatePrimaryAutoCountSearchWithParameters('newPrimarySearch', 'autoCount', xArrayPrimary, yArrayPrimary, primarySearchName, 293, 'Original Rotation');
      await browser.sleep(50000);
      await _autoCountHelper.CreateSecondaryAutoCountSearchWithParameters(autoCountPrimarySearchIndex, autoCountSecondarySearchIndex, xArraySecondary, yArraySecondary, secondarySearchName, 228, 'Original Rotation');
      await _canvasNavigationToolbarPage.ClickCanvasNavigationToolbarButton('actualSize');
      await browser.sleep(2000);
      await _annotationHelper.moveMouseToXYCoordResultSearchSidePanelAutoCountLeftClick(0, 360, 25);
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(1);
    });

    afterAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
    });

    it('should verify name for returned search run with original rotation at 70 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchName(1)).toBe(secondarySearchName);
    });
    it('should verify count for returned search run with original rotation at 70 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchCount(1)).toBe('81/81');
    });
  });

  describe('Verify name and count returned on side panel for secondary search on A1 with Original Rotation at 50 percent confidence from primary search on A1 area with Original Rotation at 60 percent confidence', () => {
    const primarySearchName = 'Primary A1 Original 60%';
    const secondarySearchName = 'Secondary A1 Original 50%';
    const autoCountPrimarySearchIndex = 2;

    beforeAll(async () => {
      await _autoCountHelper.CreatePrimaryAutoCountSearchWithParameters('newPrimarySearch', 'autoCount', xArrayPrimary, yArrayPrimary, primarySearchName, 195, 'Original Rotation');
      await browser.sleep(50000);
      await _autoCountHelper.CreateSecondaryAutoCountSearchWithParameters(autoCountPrimarySearchIndex, autoCountSecondarySearchIndex, xArraySecondary, yArraySecondary, secondarySearchName, 160, 'Original Rotation');
      await _canvasNavigationToolbarPage.ClickCanvasNavigationToolbarButton('actualSize');
      await browser.sleep(2000);
      await _annotationHelper.moveMouseToXYCoordResultSearchSidePanelAutoCountLeftClick(1, 360, 25);
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(3);
    });

    afterAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
    });

    it('should verify name for returned search run with original rotation at 50 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchName(3)).toBe(secondarySearchName);
    });
    it('should verify count for returned search run with original rotation at 50 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchCount(3)).toBe('114/114');
    });
  });

    describe('Verify name and count returned on side panel for secondary search on A1 with Original Rotation at 30 percent confidence from primary search on A1 area with Original Rotation at 40 percent confidence', () => {
        const primarySearchName = 'Primary A1 Original 40%';
        const secondarySearchName = 'Secondary A1 Original 30%';
        const autoCountPrimarySearchIndex = 4;

      beforeAll(async () => {
        await _autoCountHelper.CreatePrimaryAutoCountSearchWithParameters('newPrimarySearch', 'autoCount', xArrayPrimary, yArrayPrimary, primarySearchName, 128, 'Original Rotation');
        await browser.sleep(50000);
        await _autoCountHelper.CreateSecondaryAutoCountSearchWithParameters(autoCountPrimarySearchIndex, autoCountSecondarySearchIndex, xArraySecondary, yArraySecondary, secondarySearchName, 95, 'Original Rotation');
        await _canvasNavigationToolbarPage.ClickCanvasNavigationToolbarButton('actualSize');
        await browser.sleep(2000);
        await _annotationHelper.moveMouseToXYCoordResultSearchSidePanelAutoCountLeftClick(2, 360, 25);
        await _autoCountPage.WaitForReturnedAutoCountSearchResult(5);
      });

      afterAll(async () => {
        await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
      });

      it('should verify name for returned search run with original rotation at 30 percent confidence', async () => {
        expect(await _autoCountPage.GetAutoCountSearchName(5)).toBe(secondarySearchName);
      });
      it('should verify count for returned search run with original rotation at 30 percent confidence', async () => {
        expect(await _autoCountPage.GetAutoCountSearchCount(5)).toBe('697/697');
      });
    });

});