using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;

namespace MEP.automation.settings.Pages
{
  public class UserSettingsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public UserSettingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    // By Elements
    private By _byAddersRadioButton = By.CssSelector("[value='Adder']");
    private By _byElevationRadioButton = By.CssSelector("[value='Elevation']");
    private By _byPolarAngleRadioButton = By.CssSelector("[class=\"angle-interval ng-untouched ng-pristine ng-valid\"]");
    private By _byUserSettingsStyleTab = By.XPath("//span[.='User Settings']");
    
    // IWebElement _byAddersRadioButton
    private IWebElement AddersRadioButton => WebDriver.FindElement(_byAddersRadioButton);
    private IWebElement ElevationRadioButton => WebDriver.FindElement(_byElevationRadioButton);
    private IWebElement UserSettingsTab => WebDriver.FindElement(_byUserSettingsStyleTab);

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> PolarAngleRadioButton => WebDriver.FindElements(_byPolarAngleRadioButton);

    // Methods
    public void ClickAddersRadioButton() => ActionsHelper.Click(AddersRadioButton);
    public void ClickElevationRadioButton() => ActionsHelper.Click(ElevationRadioButton);
    public void ClickPolarAngleRadioButtonByIndex(int index) => ActionsHelper.Click(PolarAngleRadioButton.ElementAt(index));
    public void ClickUserSettingsTab() => ActionsHelper.Click(UserSettingsTab);

  }
}
