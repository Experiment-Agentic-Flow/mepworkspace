using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;

namespace MEP.automation.settings.Pages
{
  public class UserSettingsPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    public UserSettingsPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
    }

    #region By Locators
    private By _byAddersRadioButton = By.CssSelector("[value='Adder']");
    private By _byElevationRadioButton = By.CssSelector("[value='Elevation']");
    private By _byPolarAngleRadioButton = By.CssSelector("[class=\"angle-interval ng-untouched ng-pristine ng-valid\"]");
    private By _byUserSettingsStyleTab = By.XPath("//span[.='User Settings']");
    private By _byPolarModeCountCheckbox = By.CssSelector(".polar-count-enabled");
    #endregion

    // IReadOnlyCollection<IWebElement> elements
    private IReadOnlyCollection<IWebElement> PolarAngleRadioButton => WebDriver.FindElements(_byPolarAngleRadioButton);

    #region Methods
    public void ClickAddersRadioButton() => ActionsHelper.Click(_byAddersRadioButton);
    public void ClickElevationRadioButton() => ActionsHelper.Click(_byElevationRadioButton);
    public void ClickPolarAngleRadioButtonByIndex(int index) => ActionsHelper.Click(_byPolarAngleRadioButton, index: index);
    public void ClickUserSettingsTab() => ActionsHelper.Click(_byUserSettingsStyleTab);

    public void SelectDeselectPolarModeCountCheckbox(string actionCheckbox)
    {
      bool statusCheckbox = ActionsHelper.ReturnIsElementSelectedByLocator(_byPolarModeCountCheckbox);

      switch (actionCheckbox)
      {
        case "SelectCheckbox":
          if (statusCheckbox == false)
          {
            ActionsHelper.Click(_byPolarModeCountCheckbox);
          }
          break;

        case "DeselectCheckbox":
          if (statusCheckbox == true)
          {
            ActionsHelper.Click(_byPolarModeCountCheckbox);
          }

          else if (statusCheckbox == false)
          {
            
          }
          break;
        default:
          Console.WriteLine("Checkbox status is invalid !!!" + actionCheckbox);
          break;
      }
    }
    #endregion
  }
}
