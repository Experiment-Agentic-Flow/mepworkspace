using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Estimates
{
  public class EstimatesPage : BasePageModel
  {
    public EstimatesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byCreateEstimateButton = By.Id("add-estimate");

    #endregion // By Locators

    #region // Methods

    public void ClickCreateEstimateButton() => ActionsHelper.Click(_byCreateEstimateButton);

    #endregion // Methods
  }
}
