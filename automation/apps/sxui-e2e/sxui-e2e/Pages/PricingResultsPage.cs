using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class PricingResultsPage : BasePageModel

  {
    public PricingResultsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byApplySelectionsButton = By.Id("btnApplySelections");
    private By _bySelectLowestPriceButton = By.Id("select-lowest-price-button");

    #endregion

    #region Methods

    public void ClickApplySelectionsButton() => ActionsHelper.Click(_byApplySelectionsButton);

    public void ClickSelectLowestPriceButton() => ActionsHelper.Click(_bySelectLowestPriceButton);

    #endregion

  }


}
