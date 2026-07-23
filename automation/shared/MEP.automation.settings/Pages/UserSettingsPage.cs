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

    private By _byElevationRadioButton = By.XPath("//span[text()='Elevation']/preceding-sibling::input");
    private By _byAddersRadioButton = By.XPath("//span[text()='Adder']/preceding-sibling::input");
    private By _byPolarModeCountCheckbox = By.Id("polar-count-enabled");
    private By _byUserSettingsStyleTab = By.CssSelector("[class=\"navigation-link-selected\"]");
    private By _byUserSettingsPageSavedToaster = By.CssSelector("[class=\"dx-overlay-content dx-toast-success dx-toast-content\"]");
    private By AngleIntervalDropdown => By.Id("angle-interval");
    private By AngleIntervalDropdownTrigger => By.CssSelector("#angle-interval .polar-dropdown__degree");
    private By AngleIntervalOption(string degreeText) => By.XPath($"//div[@id='angle-interval-menu']" + $"//button[@role='option'][.//span[@class='polar-dropdown__option-degree']" + $"[normalize-space()='{degreeText}']]");

    #endregion By Locators

    #region Methods
    public void ClickAddersRadioButton() => ActionsHelper.Click(_byAddersRadioButton);
    public void ClickElevationRadioButton() => ActionsHelper.Click(_byElevationRadioButton);
    public void ClickUserSettingsTab() => ActionsHelper.Click(_byUserSettingsStyleTab);
    public bool IsUserSettingsPageSavedToasterVisible() => ActionsHelper.IsElementVisible(_byUserSettingsPageSavedToaster);
    public bool IsUserSettingsPageSavedToasterInvisible() => ActionsHelper.IsElementInvisible(_byUserSettingsPageSavedToaster);
    public bool IsAddersRadioButtonSelected() => ActionsHelper.ReturnIsElementSelected(_byAddersRadioButton);
    public bool IsElevationRadioButtonSelected() => ActionsHelper.ReturnIsElementSelected(_byElevationRadioButton);
    public void ClickAngleIntervalDropdown() => ActionsHelper.Click(AngleIntervalDropdown);
    public void WaitForAngleIntervalDropdownOptions(string degreeText) => WaitHelper.WaitUntilElementIsVisible(AngleIntervalOption(degreeText));
    public void ClickAngleIntervalOption(string degreeText)
    {
      var optionLocator = AngleIntervalOption(degreeText);
      ActionsHelper.Click(optionLocator);
    }
    public bool IsAngleIntervalSelected(string degreeText) => ActionsHelper.ReturnText(AngleIntervalDropdownTrigger).Trim() == degreeText;
    public void ClickPolarModeCountCheckbox() => ActionsHelper.Click(_byPolarModeCountCheckbox);

    public bool IsSelectedPolarModeCountCheckbox() => ActionsHelper.ReturnIsElementSelected(_byPolarModeCountCheckbox);

    public bool SetPolarModeCountCheckboxIfNotAlreadySet(bool shouldBeEnabled)
    {
      if (IsSelectedPolarModeCountCheckbox() != shouldBeEnabled)
      {
        ClickPolarModeCountCheckbox();
        WaitHelper.WaitUntil(driver => ActionsHelper.ReturnIsElementSelected(_byPolarModeCountCheckbox) == shouldBeEnabled);
        return true;
      }
      return false;
    }

    #endregion Methods
  }
}
