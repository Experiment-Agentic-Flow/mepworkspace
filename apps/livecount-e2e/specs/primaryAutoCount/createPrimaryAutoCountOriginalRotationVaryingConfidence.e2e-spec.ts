import { browser } from 'protractor/built';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { AutoCountHelper } from '../../helpers/autoCount/autoCount.helper';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolBar.page';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import * as CoordinatesResources from '../../resources/autoCount/autoCountCoordinates.resources.json';

describe('Run Primary Auto Count with varying confidence and verify name and count returned on annotation side panel', () => {
  const _autoCountHelper = new AutoCountHelper();
  const _autoCountPage = new AutoCountPage();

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
      await _autoCountPage.waitForPrimarySearchResultCountToBeReturned(1);
    });

    it('should verify name and count for returned search run with original rotation at 80 percent confidence', async () => {
      expect(await _autoCountPage.GetTextAutoCountSidePanelPrimarySearchResult(0)).toBe(primarySearchName);
      expect(await _autoCountPage.GetTextAutoCountSidePanelPrimarySearchResult(1)).toBe('114/114');
    });
  });

  describe('Verify name and count returned on side panel for primary search on A1 area with Original Rotation at 60 percent confidence ', () => {
    const primarySearchName = 'A1 Original 60%';

    beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        195,
        'Original Rotation'
      );
      await _autoCountPage.waitForPrimarySearchResultCountToBeReturned(3);
    });

    it('should verify name and count for returned search run with original rotation at 60 percent confidence', async () => {
      expect(await _autoCountPage.GetTextAutoCountSidePanelPrimarySearchResult(2)).toBe(primarySearchName);
      expect(await _autoCountPage.GetTextAutoCountSidePanelPrimarySearchResult(3)).toBe('268/268');
    });
  });

  describe('Verify name and count returned on side panel for primary search on A1 area with Original Rotation at 40 percent confidence ', () => {
    const primarySearchName = 'A1 Original 40%';

    beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        128,
        'Original Rotation'
      );
      await _autoCountPage.waitForPrimarySearchResultCountToBeReturned(5);
    });

    it('should verify name and count for returned search run with original rotation at 40 percent confidence', async () => {
      expect(await _autoCountPage.GetTextAutoCountSidePanelPrimarySearchResult(4)).toBe(primarySearchName);
      expect(await _autoCountPage.GetTextAutoCountSidePanelPrimarySearchResult(5)).toBe('114/114');
    });
  });
});
