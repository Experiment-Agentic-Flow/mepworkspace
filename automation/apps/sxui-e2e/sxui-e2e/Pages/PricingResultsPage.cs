using MEP.automation.core;
using MEP.automation.core.Values;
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
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _bySelectLowestPriceButton = By.Id("selectLowestPriceButton");
    private By _byStatusContainer = By.Id("statusContainer");

    #endregion By Locators

    #region Methods

    public void ClickApplySelectionsButton() => ActionsHelper.Click(_byApplySelectionsButton);

    public void ClickSelectLowestPriceButton() => ActionsHelper.Click(_bySelectLowestPriceButton);

    public void WaitUntilItemDescriptionVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDescription);

    public void WaitUntilStatusContainerInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byStatusContainer, 80000);

    public void WaitUntilStatusContainerVisible()
    {
      try
      {
        WaitHelper.WaitUntilElementIsVisible(_byStatusContainer, Times.FIVE_SECONDS);
      }
      catch (System.Exception)
      {
        // do nothing because it does not matter it cannot find the status container
        // only that it waits just in case it does appear
      }
    }

    #endregion Methods
  }
}
