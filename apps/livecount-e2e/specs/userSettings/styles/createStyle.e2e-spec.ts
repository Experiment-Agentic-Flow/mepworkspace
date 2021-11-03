import { browser } from 'protractor/built';
import { CreateEstimateHelper } from '../../../helpers/estimate/createEstimate.helper';
import { EstimatesHelper } from '../../../../hcui-e2e/common/helpers/estimates/estimates.helper';
import { NavigationHelper } from '../../../../hcui-e2e/common/helpers/common/navigation.helper';
import { HeaderPage } from '../../../../hcui-e2e/page-models/common/header.page';
import { UserSettingsHelper } from '../../../helpers/graphicalTakeoffSettings/userSettings.helper';
import { UserSettingsStylePage } from '../../../page-models/userSettingsStyle.page';
import { UserSettingsStyleHelper } from '../../../helpers/graphicalTakeoffSettings/userSettingsStyle.helper';

describe('Create New Style and verify properties', () => {
  const _userSettingsStylePage = new UserSettingsStylePage();
  const _userSettingsStyleHelper = new UserSettingsStyleHelper();
  const projectName = 'LCC Automation';
  const drawingName = 'AutoCountDrawingPDF.pdf';
  const scale = '1/8" = 1\'';

  beforeAll(async () => {
    await new CreateEstimateHelper().CreateNewProjectAndEstimateWithScaledDrawing(projectName, drawingName, scale);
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
        await _userSettingsStylePage.ClickCancelButtonCreateStylesModal();
        await browser.sleep(500);
      });

    it('should verify messaging for required fields which failed validation due to being undefined', async () => {
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('NameUndefined')).toBe('Name is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('PointStyleUndefined')).toBe('Point Style is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('LinePatternUndefined')).toBe('Line Pattern is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('PointSizeUndefined')).toBe('Point Size is required');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('StrokeWidthUndefined')).toBe('Stroke Width is required'); 
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('HighlighterWidthUndefined')).toBe('Highlighter Width is required');
    });
  });

  describe('Create Style with invalid values for required fields and verify validation', () => {
    beforeAll(async () => {
      const Name = 'LCC Invalid Style'
      const PointStyle = "Cross"
      const LinePattern = 'Dotted'
      const PointSize = '201' //max value of 200
      const StrokeWidth = '51'//max value of 50
      const PointText = 'LCC'
      const HighlighterWidth = '51' //max value of 50
      const Transparency = 0
      await _userSettingsStylePage.ClickCreateStyleButton();
      await _userSettingsStyleHelper.CreateStyleWithParameters(Name, PointStyle, LinePattern, PointSize, StrokeWidth, PointText, HighlighterWidth, Transparency)
      await browser.sleep(500);
    });

    afterAll(async () => {
        await _userSettingsStylePage.ClickCancelButtonCreateStylesModal();
      });

    it('should verify messaging for required fields which failed validation due to invalid values', async () => {
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('PointSizeExceeded')).toBe('Point Size must be a number between 1 and 200');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('StrokeWidthExceeded')).toBe('Stroke Width must be a number between 1 and 50');
      expect(await _userSettingsStylePage.GetTextFailedFieldValidation('HighlighterWidthExceeded')).toBe('Highlighter Width must be a number between 1 and 50');
    });
  });

  describe('Create Style with valid values and verify creation', () => {
    beforeAll(async () => {
      const Name = 'LCC Valid Style'
      const PointStyle = "Diagonal Cross"
      const LinePattern = 'Dashed'
      const PointSize = '15'
      const StrokeWidth = '20'
      const PointText = 'LCC'
      const HighlighterWidth = '30'
      const Transparency = 0

      await _userSettingsStylePage.ClickCreateStyleButton();
      await _userSettingsStyleHelper.CreateStyleWithParameters(Name, PointStyle, LinePattern, PointSize, StrokeWidth, PointText, HighlighterWidth, Transparency);
      await _userSettingsStylePage.ClickStyleRow(1);
      await browser.sleep(100);
    });

    afterAll(async () => {
      await _userSettingsStyleHelper.DeleteSelectedStyleRow();
      });

    fit('should verify style created with valid attributes', async () => {
      expect(await _userSettingsStylePage.ReturnStyleName(1)).toBe('LCC Valid Style');
      expect(await _userSettingsStylePage.ReturnPointSize(1)).toBe('15');
      expect(await _userSettingsStylePage.ReturnStrokeWidth(1)).toBe('20');
      expect(await _userSettingsStylePage.ReturnHighlighterWidth(1)).toBe('30');
    });
  });


});
