import { browser } from 'protractor/built';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { AutoCountHelper } from '../../helpers/autoCount/autoCount.helper';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolBar.page';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import * as CoordinatesResources from '../../resources/autoCount/autoCountCoordinates.resources.json';

describe('Run Primary Auto Count with Custom rotations and varying confidence then verify name and count returned on annotation side panel', () => {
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

  describe('Verify name and count returned on side panel for primary search on A1 area with Custom Rotation at 90 percent confidence, 45-360 range, 45 intervals ', () => {
    const primarySearchName = 'A1 Custom Rotation 90%';

    beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        293,
        'Custom Rotations',
        326,
        48, 
        175
      );
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(0);
    });

    afterAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
    });

    it('should verify name for returned search run with custom rotation at 90 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchName(0)).toBe(primarySearchName);
    });
    it('should verify count for returned search run with custom rotation at 90 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchCount(0)).toBe('99/99');
    });
  });

  describe('Verify name and count returned on side panel for primary search on A1 area with Custom Rotation at 70 percent confidence, 45-360 range, 45 intervals ', () => {
    const primarySearchName = 'A1 Custom Rotation 70%';

    beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        228,
        'Custom Rotations',
        326,
        48, 
        175
      );
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
    });

    afterAll(async () => {
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(1);
    });

    it('should verify name for returned search run with custom rotation at 70 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchName(1)).toBe(primarySearchName);
    });
    it('should verify count for returned search run with custom rotation at 70 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchCount(1)).toBe('124/124');
    });
  });

    describe('Verify name and count returned on side panel for primary search on A1 area with Custom Rotation at 90 percent confidence, 45-360 range, 45 intervals', () => {
      const primarySearchName = 'A1 Custom Rotation 50%';

      beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        160,
        'Custom Rotations',
        326,
        48, 
        175
        );
        await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
      });

      afterAll(async () => {
        await _autoCountPage.WaitForReturnedAutoCountSearchResult(2);
      });

      it('should verify name for returned search run with custom rotation at 50 percent confidence', async () => {
        expect(await _autoCountPage.GetAutoCountSearchName(2)).toBe('primarySearchName');
      });
      it('should verify count for returned search run with custom rotation at 50 percent confidence', async () => {
        expect(await _autoCountPage.GetAutoCountSearchCount(2)).toBe('212/212');
      });
    });
});
