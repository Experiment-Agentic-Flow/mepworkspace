import { browser } from 'protractor/built';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { AutoCountHelper } from '../../helpers/autoCount/autoCount.helper';
import { CanvasAnnotationToolbarPage } from '../../page-models/canvasAnnotationToolbar.page';
import { CanvasNavigationToolbarPage } from '../../page-models/canvasNavigationToolBar.page';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import * as CoordinatesResources from '../../resources/autoCount/autoCountCoordinates.resources.json';

describe('Run Primary Auto Count with 90 rotations and varying confidence then verify name and count returned on annotation side panel', () => {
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

  describe('Verify name and count returned on side panel for primary search on A1 area with Custom Rotation at 70 percent confidence ', () => {
    const primarySearchName = 'A1 Custom Rotation 70%';

    beforeAll(async () => {
      await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
        xArray,
        yArray,
        primarySearchName,
        228,
        'Custom Rotations',
        326,
        100,
        260
      );
      await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
    });

    afterAll(async () => {
      await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
    });

    it('should verify name for returned search run with custom rotation at 70 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchName(primarySearchName)).toBe('A1 Custom Rotation 70%');
    });
    it('should verify count for returned search run with custom rotation at 0 percent confidence', async () => {
      expect(await _autoCountPage.GetAutoCountSearchCount(primarySearchName)).toBe('114/1114');
    });
  });

//   describe('Verify name and count returned on side panel for primary search on A1 area with 90 Rotation at 60 percent confidence ', () => {
//     const primarySearchName = 'A1 90 Rotation 60%';

//     beforeAll(async () => {
//       await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
//         xArray,
//         yArray,
//         primarySearchName,
//         195,
//         '90° Rotations'
//       );
//       await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
//     });

//     afterAll(async () => {
//       await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
//     });

//     it('should verify name for returned search run with 90 rotation at 60 percent confidence', async () => {
//       expect(await _autoCountPage.GetAutoCountSearchName(primarySearchName)).toBe('A1 90 Rotation 60%');
//     });
//     it('should verify count for returned search run with 90 rotation at 60 percent confidence', async () => {
//       expect(await _autoCountPage.GetAutoCountSearchCount(primarySearchName)).toBe('114/114');
//     });
//   });

    // describe('Verify name and count returned on side panel for primary search on A1 area with 90 Rotation at 30 percent confidence ', () => {
    //   const primarySearchName = 'A1 90 Rotation 30%';

    //   beforeAll(async () => {
    //     await _autoCountHelper.CreateNewPrimaryAutoCountSearchWithParameters(
    //       xArray,
    //       yArray,
    //       primarySearchName,
    //       95,
    //       '90° Rotations'
    //     );
    //     await _autoCountPage.WaitForReturnedAutoCountSearchResult(primarySearchName);
    //   });

    //   afterAll(async () => {
    //     await _canvasAnnotationToolbarPage.ClickAnnotationIconDrawToolbar('autoCount');
    //   });

    //   it('should verify name for returned search run with 90 rotation at 30 percent confidence', async () => {
    //     expect(await _autoCountPage.GetAutoCountSearchName(primarySearchName)).toBe('A1 90 Rotation 30%');
    //   });
    //   it('should verify count for returned search run with 90 rotation at 30 percent confidence', async () => {
    //     expect(await _autoCountPage.GetAutoCountSearchCount(primarySearchName)).toBe('899/899');
    //   });
    // });
});
