import { browser } from 'protractor/built';
import { EstimatesHelper } from '../../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { NavigationHelper } from '../../../../hcui-e2e/common/helpers/common/navigation.helper';
import { HeaderPage } from '../../../../hcui-e2e/page-models/common/header.page';
import { UserSettingsHelper } from '../../../helpers/graphicalTakeoffSettings/userSettings.helper';
import { UserSettingsStylePage } from '../../../page-models/userSettingsStyle.page';

describe('Create New Style and verify properties', () => {
  const _userSettingsStylePage = new UserSettingsStylePage();

  beforeAll(async () => {
    if (!(await new HeaderPage().IsUserSettingsDisplayed())) {
      await new NavigationHelper().LogonToSite(browser.params.regionLogin.email, browser.params.regionLogin.password);
    }
    await new UserSettingsHelper().NavigateToUserSettingsClickTab('Styles');
  });

  afterAll(async () => {
    await new EstimatesHelper().DeleteAllEstimates();
  });

  describe('Create Style with undefined required fields and verify validation', () => {
    beforeAll(async () => {
      await _userSettingsStylePage.ClickCreateStyleButton();
      await browser.sleep(1000);
      await _userSettingsStylePage.ClickAndClearCreateStyleTextField('PointSize');
      await _userSettingsStylePage.ClickAndClearCreateStyleTextField('StrokeWidth');
      await _userSettingsStylePage.ClickAndClearCreateStyleTextField('HighlighterWidth');
      await _userSettingsStylePage.ClickCreateStyleButtonModal();
      await browser.sleep(500);
    });

    afterAll(async () => {
        await _userSettingsStylePage.ClickCancelButtonModal();
      });

    it('should verify messaging for required fields which failed validation due to being undefined', async () => {
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('Name')).toBe('Name is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('PointStyle')).toBe('Point Style is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('LinePattern')).toBe('Line Pattern is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('PointSize')).toBe('Point Size is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('StrokeWidth')).toBe('Stroke Width is required');
    });
  });

//   describe('Create Style with invalid values for required fields and verify validation', () => {
//     beforeAll(async () => {
//       await _userSettingsStylePage.ClickCreateStyleButton();
//       await browser.sleep(500);
//       await _userSettingsStylePage.ClearAndClickCreateStyleTextField('PointSize');
//       await _userSettingsStylePage.ClearAndClickCreateStyleTextField('StrokeWidth');
//       await _userSettingsStylePage.ClearAndClickCreateStyleTextField('HighlighterWidth');
//       await _userSettingsStylePage.ClickCreateStyleButtonModal();
//       await browser.sleep(500);
//     });

//     afterAll(async () => {
//         await _userSettingsStylePage.ClickCancelButtonModal();
//       });

//     it('should verify messaging for required fields which failed validation due to invalid values', async () => {
//       expect(await _userSettingsStylePage.GetTextFailedFieldValidation('Name')).toBe('Name is required');
//       expect(await _userSettingsStylePage.GetTextFailedFieldValidation('PointStyle')).toBe('Point Style is required');
//       expect(await _userSettingsStylePage.GetTextFailedFieldValidation('LinePattern')).toBe('Line Pattern is required');
//       expect(await _userSettingsStylePage.GetTextFailedFieldValidation('PointSize')).toBe('Point Size is required');
//       expect(await _userSettingsStylePage.GetTextFailedFieldValidation('StrokeWidth')).toBe('Stroke Width is required');
//     });
//   });


});
