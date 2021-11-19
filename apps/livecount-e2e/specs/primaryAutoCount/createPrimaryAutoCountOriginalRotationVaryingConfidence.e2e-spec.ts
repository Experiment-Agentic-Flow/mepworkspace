import { browser } from 'protractor/built';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { AutoCountHelper } from '../../helpers/autoCount/autoCount.helper';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolBar.page';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import * as CoordinatesResources from '../../resources/autoCount/autoCountCoordinates.resources.json';

describe('Run Primary Auto Count with original rotation and varying confidence then verify name and count returned on annotation side panel', () => {
  const _autoCountHelper = new AutoCountHelper();
  const _autoCountPage = new AutoCountPage();
  const _canvasAnnotationToolbarPage = new CanvasAnnotationToolbarPage();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';
  const xArray = [CoordinatesResources.A1XStart325, CoordinatesResources.A1XEnd360];
  const yArray = [CoordinatesResources.A1YStart290, CoordinatesResources.A1YEnd350];

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
    await new CanvasNavigationToolbarPage().ClickCanvasNavigationToolbarButton('actualSize');
    await browser.sleep(500);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Verify name and count returned on side panel for primary search on A1 area with Original Rotation at 80 percent confidence ', () => {
    const primarySearchName = 'A1 Original 80%';

    beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        260,
        'Original Rotation'
      );
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
    });

    afterAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
    });

    it('should verify name for returned search run with original rotation at 80 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchName(primarySearchName)).toBe('A1 Original 80%');
    });
    it('should verify count for returned search run with original rotation at 80 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchCount(primarySearchName)).toBe('114/114');
    });
  });

  describe('Verify name and count returned on side panel for primary search on A1 area with Original Rotation at 50 percent confidence ', () => {
    const primarySearchName = 'A1 Original 50%';

    beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        160,
        'Original Rotation'
      );
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
    });

    afterAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
    });

    it('should verify name for returned search run with original rotation at 50 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchName(primarySearchName)).toBe('A1 Original 50%');
    });
    it('should verify count for returned search run with original rotation at 50 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchCount(primarySearchName)).toBe('171/171');
    });
  });

    describe('Verify name and count returned on side panel for primary search on A1 area with Original Rotation at 20 percent confidence ', () => {
      const primarySearchName = 'A1 Original 20%';

      beforeAll(async () => {
        await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
          xArray,
          yArray,
          primarySearchName,
          62,
          'Original Rotation'
        );
        await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
      });

      afterAll(async () => {
        await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
      });

      it('should verify name for returned search run with original rotation at 20 percent confidence', async () => {
        expect(await _autoCountPage.GetAutoCountSearchName(primarySearchName)).toBe('A1 Original 20%');
      });
      it('should verify count for returned search run with original rotation at 20 percent confidence', async () => {
        expect(await _autoCountPage.GetAutoCountSearchCount(primarySearchName)).toBe('2264/2264');
      });
    });
});
