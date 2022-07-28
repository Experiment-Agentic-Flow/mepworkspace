using MEP.automation.core;
using MEP.automation.settings.Pages;

namespace MEP.automation.settings.Helper
{
  public class SettingsStyleHelper
  {
    private WebDriverManager _webDriverManager;
    private SettingsStylesPage _settingsStylePage;

    public SettingsStyleHelper(WebDriverManager webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _settingsStylePage = new SettingsStylesPage(webDriverManager);
    }

    public void CreateNewStyleWithParameters()
    {
      _settingsStylePage.ClickSettingsStyleTab();
      _settingsStylePage.ClickCreateNewStyleButton();
      _settingsStylePage.SendKeysStyleNameField("_LCN AUTO STYLE");
      _settingsStylePage.ClickPointStyleDropdown();
      _settingsStylePage.ClickSpecificRecordStylePointStyleDropdown("Cross");
      _settingsStylePage.ClickLinePatternDropdown();
      _settingsStylePage.ClickSpecificRecordLinePatternInDropdown("Dashed");
      _settingsStylePage.SendKeysPointSizeField("15");
      _settingsStylePage.SendKeysStrokeWidthField("10");
      _settingsStylePage.SendKeysPointTextField("LCN");
      _settingsStylePage.SendKeysHighlighterWidth("5");
      _settingsStylePage.ClickCreateDefinedStyleButton();
    }
  }
}
