using MEP.automation.core.Helpers;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace MEP.automation.settings.Helper
{
  public class SettingsStyleHelper
  {
    private ScenarioContext _scenarioContext;
    private SettingsStylesPage _settingsStylePage;
    private WaitHelper _waitHelper;

    //Data
    private CustomStyleProperties customStyleProperties = JsonConvert.DeserializeObject<List<CustomStyleProperties>>(File.ReadAllText(@"TestData/CustomStyleProperties.json"))[0];

    private EditStyleProperties editStyleProperties = JsonConvert.DeserializeObject<List<EditStyleProperties>>(File.ReadAllText(@"TestData/EditStyleProperties.json"))[0];

    public SettingsStyleHelper(ScenarioContext scenarioContext, SettingsStylesPage settingsStylePage, WaitHelper waitHelper)
    {
      _scenarioContext = scenarioContext;
      _settingsStylePage = settingsStylePage;
      _waitHelper = waitHelper;
    }

    public void CreateCustomStyle()
    {
      _settingsStylePage.ClickCreateDefinedStyleButton();
      _settingsStylePage.IsSettingsOverlayDisabledInvisible();
    }

    public void CreateNewStyleWithParameters(bool companyStyle = true)
    {
      _settingsStylePage.ClickSettingsStyleTab();
      if (companyStyle) //if used in hcui for duplicate style
      // if feature file contains tag > create a new company style
      if (_scenarioContext.ScenarioInfo.Tags.Contains("companyStyles"))
      {
        _settingsStylePage.ClickCompanyStylesLink();
      }
      _waitHelper.PowerNap("large");
      DeleteEditStyleIfOneExists();
      DeleteCustomStyleIfOneExists();
      _waitHelper.PowerNap("large");
      _settingsStylePage.ClickCreateNewStyleButton();
      // small sleep to let dialog render
      _waitHelper.PowerNap("large");
      DefineStyleName(customStyleProperties.styleName);
      SelectStyleIndustry(customStyleProperties.industry);
      SelectStylePointStyle();
      SelectStyleLinePattern();
      _settingsStylePage.SendKeysPointSizeField(customStyleProperties.pointSize);
      _settingsStylePage.SendKeysStrokeWidthField(customStyleProperties.strokeWidth);
      _settingsStylePage.SendKeysPointTextField(customStyleProperties.pointText);
      _settingsStylePage.SendKeysHighlighterWidth(customStyleProperties.highlighterWidth);
      _settingsStylePage.MoveTransparencySlider(customStyleProperties.transparencyTwentyPercent);
      SelectStyleColorProperties();
      CreateCustomStyle();
      _waitHelper.PowerNap("large");
    }

    public void DefineStyleName(string styleName)
    {
      _settingsStylePage.SendKeysStyleNameField(styleName);
      _waitHelper.PowerNap("medium");
    }

    public void DeleteAnyStyleByName(string styleName)
    {
      _waitHelper.PowerNap("large");
      _settingsStylePage.SendKeysStylesListSearchField(styleName);
      _waitHelper.PowerNap("large");
      _settingsStylePage.IsLcnCustomStyleVisible();
      _settingsStylePage.ClickCustomLcnStyle();
      _waitHelper.PowerNap("large");
      _settingsStylePage.ClickDeleteStyleButton();
      _settingsStylePage.ClickConfirmDeleteStyleButton();
      _settingsStylePage.WaitUntilCustomStyleElementRemoved();
      // adding a small sleep to ensure style is actually deleted server side for next run
      _waitHelper.PowerNap("large");
      _waitHelper.PowerNap("large");
    }

    public void DeleteCanvasStyleByName(string styleName)
    {
      _settingsStylePage.SendKeysStylesListSearchField(styleName);
      _waitHelper.PowerNap("large");
      _settingsStylePage.IsCanvasCustomStyleVisible();
      _settingsStylePage.ClickCanvasLcnStyle();
      _settingsStylePage.ClickCanvasLcnStyle();
      _waitHelper.PowerNap("large");
      _settingsStylePage.ClickDeleteStyleButton();
      _settingsStylePage.ClickConfirmDeleteStyleButton();
      _settingsStylePage.WaitUntilCanvasStyleElementRemoved();
      // adding a small sleep to ensure style is actually deleted server side for next run
      _waitHelper.PowerNap("xlarge");
    }

    public void DeleteCustomStyleIfOneExists()
    {
      // if feature file contains tag > click company style > proceed with deletion
      if (_scenarioContext.ScenarioInfo.Tags.Contains("companyStyles"))
      {
        _settingsStylePage.ClickCompanyStylesLink();
        // small sleep to allow grid to load
        _waitHelper.PowerNap("large");
      }

      var customStyleVisible = _settingsStylePage.IsLcnCustomStyleVisible();
      if (customStyleVisible == true)
      {
        //custom style exists and is visible in grid
        _waitHelper.PowerNap("large");
        _settingsStylePage.ClickCustomLcnStyle();
        _settingsStylePage.ClickDeleteStyleButton();
        _settingsStylePage.ClickConfirmDeleteStyleButton();
        _waitHelper.PowerNap("large");
        // small sleep to allow grid to load
        _waitHelper.PowerNap("large");
      }
      if (customStyleVisible == false)
      {
        //custom style exists and is not visible in grid
        _waitHelper.PowerNap("large");
        _settingsStylePage.SendKeysStylesListSearchField(customStyleProperties.styleName);
        var filteredCustomStyleVisible = _settingsStylePage.IsLcnCustomStyleVisible();
        if (filteredCustomStyleVisible == true)
        {
          _settingsStylePage.ClickCustomLcnStyle();
          _settingsStylePage.ClickDeleteStyleButton();
          _settingsStylePage.ClickConfirmDeleteStyleButton();
          _waitHelper.PowerNap("large");
        }
        // when no custom style exists, then move on to to create new custom style
      }
    }

    public void DeleteDuplicatedStyle()
    {
      _settingsStylePage.ClearStylesListSearchField();
      _settingsStylePage.SendKeysStylesListSearchField(customStyleProperties.duplicateCompanyStyleName);
      _settingsStylePage.IsDuplicatedCustomStyleVisible();
      _waitHelper.PowerNap("medium");
      _settingsStylePage.ClickDuplicatedCustomStyle();
      _settingsStylePage.ClickDeleteStyleButton();
      _waitHelper.PowerNap("medium");
      _settingsStylePage.ClickConfirmDeleteStyleButton();
      _settingsStylePage.WaitUntilDuplicateStyleElementRemoved();
      _settingsStylePage.ClearStylesListSearchField();
      DeleteAnyStyleByName(customStyleProperties.styleName);
    }

    public void DeleteEditJobAndCompanyStyle()
    {
      _settingsStylePage.ClickSettingsStyleTab();
      _settingsStylePage.ClickJobStylesLink();
      _waitHelper.PowerNap("large");
      _settingsStylePage.SendKeysStylesListSearchField(editStyleProperties.styleName);
      _waitHelper.PowerNap("large");
      _settingsStylePage.IsLcnEditStyleVisible();
      _settingsStylePage.ClickEditLcnStyle();
      _settingsStylePage.ClickDeleteStyleButton();
      _settingsStylePage.ClickConfirmDeleteStyleButton();
      _settingsStylePage.WaitUntilCustomStyleElementRemoved();
      _waitHelper.PowerNap("large");

      if (_scenarioContext.ScenarioInfo.Tags.Contains("companyStyles"))
      {
        _settingsStylePage.ClearStylesListSearchField();
        _settingsStylePage.ClickCompanyStylesLink();
        _settingsStylePage.ClickEditLcnStyle();
        _settingsStylePage.ClickEditStyleButton();
        _settingsStylePage.ClearEditStyleNameField();
        DefineStyleName(customStyleProperties.styleName);
        CreateCustomStyle();
        _waitHelper.PowerNap("large");
        DeleteCustomStyleIfOneExists();
        _waitHelper.PowerNap("large");
      }
    }

    public void DeleteEditStyleIfOneExists()
    {
      var editStyleVisible = _settingsStylePage.IsLcnEditStyleVisible();
      if (editStyleVisible == true)
      {
        _settingsStylePage.ClickEditLcnStyle();
        _settingsStylePage.ClickDeleteStyleButton();
        _settingsStylePage.ClickConfirmDeleteStyleButton();
        _waitHelper.PowerNap("large");
      }
    }

    public void DuplicateStyle()
    {
      _settingsStylePage.ClickCustomLcnStyle();
      _settingsStylePage.ClickDuplicateStyleButton();
      DefineStyleName(customStyleProperties.duplicateCompanyStyleName);
      _settingsStylePage.ClickCreateDefinedStyleButton();
    }

    public void EditCompanyStyleColor()
    {
      _settingsStylePage.ClickPickLineColorSelector();
      _settingsStylePage.ClickPickLineColorGreen();
      _settingsStylePage.ClickPickHighlighterColorSelector();
      _settingsStylePage.ClickPickHighlighterColorRed();
      _settingsStylePage.ClickPickPointColorSelector();
      _settingsStylePage.ClickPickPointColorBlue();
      _settingsStylePage.ClickPickFillColorSelector();
      _settingsStylePage.ClickPickFillColorOrange();
    }

    public void EditSettingStyles()
    {
      _settingsStylePage.ClickCustomLcnStyle();
      _settingsStylePage.ClickEditStyleButton();
      _settingsStylePage.ClearEditStyleNameField();
      DefineStyleName(editStyleProperties.styleName);
      SelectStyleIndustry(editStyleProperties.industry);
      _settingsStylePage.ClickPointStyleDropdown();
      _settingsStylePage.ClickSpecificRecordStylePointStyleDropdown(editStyleProperties.pointType);
      _settingsStylePage.ClickLinePatternDropdown();
      _settingsStylePage.ClickSpecificRecordLinePatternInDropdown(editStyleProperties.linePattern);
      _settingsStylePage.SendKeysPointSizeField(editStyleProperties.pointSize);
      _settingsStylePage.SendKeysStrokeWidthField(editStyleProperties.strokeWidth);
      _settingsStylePage.ClearEditPointTextField();
      _settingsStylePage.SendKeysPointTextField(editStyleProperties.pointText);
      _settingsStylePage.SendKeysHighlighterWidth(editStyleProperties.highlighterWidth);
      _settingsStylePage.MoveTransparencySlider(editStyleProperties.transparencyFiftyPercent);
      EditCompanyStyleColor();
      CreateCustomStyle();
      _waitHelper.PowerNap("large");
    }

    public void ImportCompanyStyleToJobStyles()
    {
      _settingsStylePage.ClickJobStylesLink();
      _settingsStylePage.ClickImportStylesButton();
      _waitHelper.PowerNap("large");
      _settingsStylePage.ClickSelectAllCompanyStylesCheckBox();
      _settingsStylePage.ClickAddStylesButton();
      _waitHelper.PowerNap("large");
    }

    public void NavigateToStylePageDeleteStyleByName()
    {
      _settingsStylePage.ClickSettingsStyleTab();
      DeleteAnyStyleByName(customStyleProperties.styleName);
    }

    public void SelectStyleColorProperties()
    {
      _settingsStylePage.ClickPickLineColorSelector();
      _settingsStylePage.ClickPickLineColorRed();
      _settingsStylePage.ClickPickHighlighterColorSelector();
      _settingsStylePage.ClickPickHighlighterColorGreen();
      _settingsStylePage.ClickPickPointColorSelector();
      _settingsStylePage.ClickPickPointColorOrange();
      _settingsStylePage.ClickPickFillColorSelector();
      _settingsStylePage.ClickPickFillColorBlue();
    }

    public void SelectStyleIndustry(string industry)
    {
      _settingsStylePage.ClickIndustryDropdown();
      _settingsStylePage.ClickSpecificRecordIndustryDropdown(industry);
    }

    public void SelectStyleLinePattern()
    {
      _settingsStylePage.ClickLinePatternDropdown();
      _settingsStylePage.ClickSpecificRecordLinePatternInDropdown(customStyleProperties.linePattern);
    }

    public void SelectStylePointStyle()
    {
      _settingsStylePage.ClickPointStyleDropdown();
      _settingsStylePage.ClickSpecificRecordStylePointStyleDropdown(customStyleProperties.pointType);
    }

    public void ValidatePropertiesOnEditExistingStyleModal()
    {
      Assert.Equal("_CanvasStyle", _settingsStylePage.ReturnTextStyleName(0));
      Assert.Equal("GFI", _settingsStylePage.ReturnTextPointStyle());
      Assert.Equal("Solid", _settingsStylePage.ReturnTextLineStyle(0));
      Assert.Equal("15", _settingsStylePage.ReturnTextPointSize(0));
      Assert.Equal("15", _settingsStylePage.ReturnTextStrokeWidth(0));
      Assert.Equal("20", _settingsStylePage.ReturnStyleHighlighterWidth(0));
      Assert.Equal("LCN_Test", _settingsStylePage.ReturnTextPointTextField());
      Assert.Equal("#999999", _settingsStylePage.ReturnTextLineColorValue());
      Assert.Equal("#ffff00", _settingsStylePage.ReturnTextHighlighterColorValue());
      Assert.Equal("#9900ff", _settingsStylePage.ReturnTextPointColorValue());
      Assert.Equal("#ff00ff", _settingsStylePage.ReturnTextFillColorValue());
    }
  }
}
