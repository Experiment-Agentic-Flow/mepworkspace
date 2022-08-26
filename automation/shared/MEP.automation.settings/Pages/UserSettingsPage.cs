using MEP.automation.core.Helper;
using MEP.automation.core.Pages;
using MEP.automation.core;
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
    private By _byUserSettingsStyleTab = By.XPath("//span[.='User Settings']");


    // IWebElement _byAddersRadioButton
    private IWebElement AddersRadioButton => WebDriver.FindElement(_byAddersRadioButton);
    private IWebElement ElevationRadioButton => WebDriver.FindElement(_byElevationRadioButton);
    private IWebElement UserSettingsTab => WebDriver.FindElement(_byUserSettingsStyleTab);

    // Methods
    public void ClickAddersRadioButton() => ActionsHelper.Click(AddersRadioButton);
    public void ClickElevationRadioButton() => ActionsHelper.Click(ElevationRadioButton);
    public void ClickUserSettingsTab() => ActionsHelper.Click(UserSettingsTab);
  }
}
