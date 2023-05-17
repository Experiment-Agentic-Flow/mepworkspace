using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;

namespace MEP.automation.settings.Helper
{
  public class SettingsStyleHelper
  {
    //Data
    CustomStyleProperties customStyleProperties = JsonConvert.DeserializeObject<List<CustomStyleProperties>>(File.ReadAllText(@"TestData/CustomStyleProperties.json"))[0];

    private WebDriverManager _webDriverManager;
    private SettingsStylesPage _settingsStylePage;
    private WaitHelper _waitHelper;

    public SettingsStyleHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _settingsStylePage = new SettingsStylesPage(webDriverManager);
      _waitHelper = new WaitHelper(webDriverManager);
    }

    public void DeleteCustomStyleIfOneExists()
    {
      var customStyleVisible = _settingsStylePage.IsLcnCustomStyleVisible();
      if (customStyleVisible == true)
      {
        //custom style exists and is visible in grid
        _settingsStylePage.ClickCustomLcnStyle();
        _settingsStylePage.ClickDeleteStyleButton();
        _settingsStylePage.ClickConfirmDeleteStyleButton();
      }
      if (customStyleVisible == false)
      {
        //custom style exists and is not visible in grid
        _settingsStylePage.SendKeysStylesListSearchField(customStyleProperties.styleName);
        var filteredCustomStyleVisible = _settingsStylePage.IsLcnCustomStyleVisible();
        if (filteredCustomStyleVisible == true)
        {
          _settingsStylePage.ClickCustomLcnStyle();
          _settingsStylePage.ClickDeleteStyleButton();
          _settingsStylePage.ClickConfirmDeleteStyleButton();
        }
        // when no custom style exists, then move on to to create new custom style
      }
    }

    public void CreateNewStyleWithParameters()
    {
      _settingsStylePage.ClickSettingsStyleTab();
      DeleteCustomStyleIfOneExists();
      _settingsStylePage.ClickCreateNewStyleButton();
      // small sleep to let dialog render
      _waitHelper.PowerNap("large");
      DefineStyleName();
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
    }

    public void DefineStyleName()
    {
      _settingsStylePage.SendKeysStyleNameField(customStyleProperties.styleName);
      _waitHelper.PowerNap("medium");
    }

    public void SelectStyleIndustry(string industry)
    {
      _settingsStylePage.ClickIndustryDropdown();
      _settingsStylePage.ClickSpecificRecordIndustryDropdown(industry);
      _waitHelper.PowerNap("medium");
    }

    public void SelectStylePointStyle()
    {
      _settingsStylePage.ClickPointStyleDropdown();
      // small sleep to allow dropdown to expand and symbol points to load / display
      _waitHelper.PowerNap("large");
      _settingsStylePage.ClickSpecificRecordStylePointStyleDropdown(customStyleProperties.pointType);
      _waitHelper.PowerNap("medium");
    }

    public void SelectStyleLinePattern()
    {
      _settingsStylePage.ClickLinePatternDropdown();
      _waitHelper.PowerNap("large");
      _settingsStylePage.ClickSpecificRecordLinePatternInDropdown(customStyleProperties.linePattern);
      _waitHelper.PowerNap("medium");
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

    public void CreateCustomStyle()
    {
      _settingsStylePage.ClickCreateDefinedStyleButton();
      _settingsStylePage.IsSettingsOverlayDisabledInvisible();
    }

    public void DeleteStyleByName()
    {
      _settingsStylePage.ClickSettingsStyleTab();
      _settingsStylePage.SendKeysStylesListSearchField(customStyleProperties.styleName);
      _settingsStylePage.IsLcnCustomStyleVisible();
      _settingsStylePage.ClickCustomLcnStyle();
      _settingsStylePage.ClickDeleteStyleButton();
      _settingsStylePage.ClickConfirmDeleteStyleButton();
      _settingsStylePage.WaitUntilCustomStyleElementRemoved();
    }
  }
}
