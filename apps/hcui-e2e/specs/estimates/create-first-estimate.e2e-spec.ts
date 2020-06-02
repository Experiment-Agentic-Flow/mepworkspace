import { Guid } from 'guid-typescript';
import { Estimate } from '../../common/data-setup/estimates/estimate';
import { DateHandler } from '../../common/handlers/date-handler';
import { NavigationHelper } from '../../common/helpers/common/navigation.helper';
import { EstimatesHelper } from '../../common/helpers/estimates/estimates.helper';
import { FirstEstimatesHelper } from '../../common/helpers/estimates/first-estimates.helper';
import * as CommonResources from '../../common/resources/common.resources.json';
import * as ErrorsResources from '../../common/resources/errors/errors.resources.json';
import * as EstimatesResources from '../../common/resources/estimates/estimates.resources.json';
import * as PagesResources from '../../common/resources/pages/pages.resources.json';
import { EstimateValidation } from '../../common/validation/estimates/estimate.validation';
import { HeaderPage } from '../../page-models/common/header.page';

describe('Create First Estimate', () => {
  let _dateHandler = new DateHandler();
  let _estimate = new Estimate();
  let _estimatesHelper = new EstimatesHelper();
  let _estimateValidation = new EstimateValidation();
  let _firstEstimateHelper = new FirstEstimatesHelper();
  let _headerPage = new HeaderPage();
  let _navigationHelper = new NavigationHelper();

  beforeAll(async () => {
    if (!(await _headerPage.IsUserSettingsDisplayed())) {
      await _navigationHelper.Estimates();
    } else {
      await _navigationHelper.DirectlyTo(PagesResources.Estimates);
    }
  });

  afterEach(async () => {
    await _navigationHelper.DirectlyTo(PagesResources.Estimates);
  });

  describe('Estimate Name', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      estimate.EstimateName = '';
      await _firstEstimateHelper.CreateFirstEstimate(estimate);
      expect(await _estimateValidation.ErrorMessage(ErrorsResources.IsRequired, EstimatesResources.EstimateName)).toBe(
        true
      );
    });

    fit('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.SpecialCharacters;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.LeadingTrailingSpaces + estimate.EstimateName;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = estimate.EstimateName + CommonResources.LeadingTrailingSpaces;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.AlphaSingle;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.NumericSingle;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = CommonResources.AlphaNumericShort;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateName = Guid.create().toString();
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Estimate Id', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = '';
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.SpecialCharacters;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.LeadingTrailingSpaces + estimate.EstimateId;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = estimate.EstimateId + CommonResources.LeadingTrailingSpaces;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.AlphaSingle;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.NumericSingle;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = CommonResources.AlphaNumericShort;
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.EstimateId = Guid.create().toString();
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        expect(await _estimateValidation.Estimate(estimate)).toBe(true);
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });

  describe('Bid Date & Time', () => {
    it('Empty string', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve('');
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Special characters', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve(CommonResources.SpecialCharacters);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Leading spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve(CommonResources.LeadingTrailingSpaces + estimate.BidDate);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Trailing spaces', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve(estimate.BidDate + CommonResources.LeadingTrailingSpaces);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single alpha', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve(CommonResources.AlphaSingle);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Single numeric', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve(CommonResources.NumericSingle);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric short', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve(CommonResources.AlphaNumericShort);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Alphanumeric long', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = Promise.resolve(Guid.create().toString());
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Today', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate();
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Tomorrow', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(1);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('Yesterday', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(-1);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('+1 year', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(365);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('+1 year - 1 day', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(364);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });

    it('+1 year + 1 day', async () => {
      let estimate = new Estimate(_estimate);
      try {
        estimate.BidDate = _dateHandler.GetDate(366);
        await _firstEstimateHelper.CreateFirstEstimate(estimate);
        // TODO: Write code for proper validation
      } finally {
        await _estimatesHelper.DeleteEstimate(estimate.EstimateName);
      }
    });
  });
});
