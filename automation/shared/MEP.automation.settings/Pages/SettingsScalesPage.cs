using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.settings.Pages
{
  public class SettingsScalesPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public SettingsScalesPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators

    private By _byCreateNewScaleButton = By.Id("createButton");
    private By _byDeleteScaleButton = By.Id("deleteButton");
    private By _byScaleDrawingLengthTextField = By.CssSelector("[formcontrolname=\"drawingLength\"]");
    private By _byScaleDropdownArrow = By.CssSelector("[class=\"ng-arrow-wrapper\"]");
    private By _byScaleDropdownOptions = By.CssSelector("div[role='listbox']");
    private By _byScaleNameTextField = By.CssSelector("[formcontrolname=\"name\"]");
    private By _byScaleScreenLengthTextField = By.CssSelector("[formcontrolname=\"screenLength\"]");

    #endregion By Locators
  }
}
