import { browser } from 'protractor/built';
import { CreateEstimateHelper } from '../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { AutoCountPage } from '../../page-models/autoCount.page';
import { AutoCountHelper } from '../../helpers/autoCount/autoCount.helper';
import * as CoordinatesResources from '../../resources/annotationDraw/DrawCoordinates.resources.json';

describe('Verify new primary search modal on Auto Count', () => {
  const _autoCountHelper = new AutoCountHelper();
  const _autoCountPage = new AutoCountPage();

  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Verify new primary search modal on Auto Count with the Original Rotation option selected', () => {
    beforeAll(async () => {

      const xArray = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450];
      const yArray = [CoordinatesResources.YCoord50, CoordinatesResources.YCoord100];

      await _autoCountHelper.DefineAutoCountSearchAreaWithParameters('newSearch', 'autoCount', xArray, yArray, 'Automation Primary Search Name', 5, 'Original Rotation');
      await browser.sleep(1500);
    });
    
    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify modal header', async () => {
      expect(await _autoCountPage.GetTextAutoCountModalHeader()).toBe('Auto Count');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify new primary search header', async () => {
      expect(await _autoCountPage.GetTextNewPrimarySearchAutoCountModalHeader()).toBe('New Primary Search');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify search name header', async () => {
      expect(await _autoCountPage.GetTextSearchNameHeaderModalAutoCount()).toBe('Name');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify slide confidence header', async () => {
      expect(await _autoCountPage.GetTextSlideConfidenceHeaderModalAutoCount()).toBe('Confidence');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify confidence percent value on slide', async () => {
      expect(await _autoCountPage.GetTextConfidencePercentValueSlide()).toBe('75%');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify select rotation header', async () => {
      expect(await _autoCountPage.GetTextSelectRotationHeaderModalAutoCount()).toBe('Rotation');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify cancel button name', async () => {
      expect(await _autoCountPage.GetTextCancelButtonModalAutoCount()).toBe('Cancel');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify create search button name', async () => {
      expect(await _autoCountPage.GetTextCreateSearchButtonModalAutoCount()).toBe('Search');
    });

    it('should open primary search modal on Auto Count with the Original Rotation option selected - verify edit selection button name', async () => {
      expect(await _autoCountPage.GetTextEditSelectionButtonModalAutoCount()).toBe('Edit Selection');
    });
  });

  describe('Verify new primary search modal on Auto Count with the 90° Rotations option selected', () => {
    beforeAll(async () => {

      const xArray = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450];
      const yArray = [CoordinatesResources.YCoord50, CoordinatesResources.YCoord100];

      await _autoCountPage.ClickCancelButtonModalAutoCount();
      await _autoCountPage.ClickCloseAutoCountSidePanel();
      await _autoCountHelper.DefineAutoCountSearchAreaWithParameters('newSearch', 'autoCount', xArray, yArray, 'Automation Primary Search Name', 10, '90° Rotations');
      await browser.sleep(1500);
    });
    
    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify modal header', async () => {
      expect(await _autoCountPage.GetTextAutoCountModalHeader()).toBe('Auto Count');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify new primary search header', async () => {
      expect(await _autoCountPage.GetTextNewPrimarySearchAutoCountModalHeader()).toBe('New Primary Search');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify search name header', async () => {
      expect(await _autoCountPage.GetTextSearchNameHeaderModalAutoCount()).toBe('Name');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify slide confidence header', async () => {
      expect(await _autoCountPage.GetTextSlideConfidenceHeaderModalAutoCount()).toBe('Confidence');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify confidence percent value on slide', async () => {
      expect(await _autoCountPage.GetTextConfidencePercentValueSlide()).toBe('70%');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify select rotation header', async () => {
      expect(await _autoCountPage.GetTextSelectRotationHeaderModalAutoCount()).toBe('Rotation');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify cancel button name', async () => {
      expect(await _autoCountPage.GetTextCancelButtonModalAutoCount()).toBe('Cancel');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify create search button name', async () => {
      expect(await _autoCountPage.GetTextCreateSearchButtonModalAutoCount()).toBe('Search');
    });

    it('should open primary search modal on Auto Count with the 90° Rotations option selected - verify edit selection button name', async () => {
      expect(await _autoCountPage.GetTextEditSelectionButtonModalAutoCount()).toBe('Edit Selection');
    });
  });

  describe('Verify new primary search modal on Auto Count with the Custom Rotations option selected', () => {
    beforeAll(async () => {

      const xArray = [CoordinatesResources.XCoord400, CoordinatesResources.XCoord450];
      const yArray = [CoordinatesResources.YCoord50, CoordinatesResources.YCoord100];

      await _autoCountPage.ClickCancelButtonModalAutoCount();
      await _autoCountPage.ClickCloseAutoCountSidePanel();
      await _autoCountHelper.DefineAutoCountSearchAreaWithParameters('newSearch', 'autoCount', xArray, yArray, 'Automation Primary Search Name', 15, 'Custom Rotations', 1, 2, 1);
      await browser.sleep(1500);
    });
    
    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify modal header', async () => {
      expect(await _autoCountPage.GetTextAutoCountModalHeader()).toBe('Auto Count');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify new primary search header', async () => {
      expect(await _autoCountPage.GetTextNewPrimarySearchAutoCountModalHeader()).toBe('New Primary Search');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify search name header', async () => {
      expect(await _autoCountPage.GetTextSearchNameHeaderModalAutoCount()).toBe('Name');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify slide confidence header', async () => {
      expect(await _autoCountPage.GetTextSlideConfidenceHeaderModalAutoCount()).toBe('Confidence');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify confidence percent value on slide', async () => {
      expect(await _autoCountPage.GetTextConfidencePercentValueSlide()).toBe('65%');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify select rotation header', async () => {
      expect(await _autoCountPage.GetTextSelectRotationHeaderModalAutoCount()).toBe('Rotation');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify slide custom rotation header', async () => {
      expect(await _autoCountPage.GetTextSlideCustomRotationHeaderAutoCount()).toBe('Custom Rotation:');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify custom rotation start degrees value on slide', async () => {
      expect(await _autoCountPage.GetTextCustomRotationStartDegreesValueSlide()).toBe('70°');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify custom rotation end degrees value on slide', async () => {
      expect(await _autoCountPage.GetTextCustomRotationEndDegreesValueSlide()).toBe('90°');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify slide interval header', async () => {
      expect(await _autoCountPage.GetTextSlideIntervalHeaderAutoCount()).toBe('Interval');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify interval degrees value on slide', async () => {
      expect(await _autoCountPage.GetTextIntervalDegreesValueSlide()).toBe('5°');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify select rotation header', async () => {
      expect(await _autoCountPage.GetTextWarningCustomRotationOptions()).toBe('Warning: Searches with more than one rotation could take a few minutes to execute.');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify cancel button name', async () => {
      expect(await _autoCountPage.GetTextCancelButtonModalAutoCount()).toBe('Cancel');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify create search button name', async () => {
      expect(await _autoCountPage.GetTextCreateSearchButtonModalAutoCount()).toBe('Search');
    });

    it('should open primary search modal on Auto Count with the Custom Rotations option selected - verify edit selection button name', async () => {
      expect(await _autoCountPage.GetTextEditSelectionButtonModalAutoCount()).toBe('Edit Selection');
    });
  });
});