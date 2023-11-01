using MEP.automation.core;
using OpenQA.Selenium;

namespace analyticsPortal_e2e.Pages
{
  class ForecastPage : BasePageModel
  {
    public ForecastPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byForecastPageTitle = By.CssSelector("app-forecast > div > div > h4");
    private By _byForecastSelectionTitle = By.CssSelector("app-forecast-selection > div > div > h4");
    private By _bySubmitButton = By.CssSelector("div.forecast-selector div.submit > button");

    #endregion

    #region Methods
    public bool IsForecastPageDisplayed(string user)
    {
      bool isDisplayed = false;

      try
      {
        isDisplayed = ActionsHelper.IsElementTextPresent(_byForecastPageTitle, "Forecast - Beta");

      }
      catch
      {
        isDisplayed = false;
      }
      return isDisplayed;
    }

    #endregion

  }
}
