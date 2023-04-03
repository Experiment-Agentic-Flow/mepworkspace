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
    private By _byItemDescription = By.CssSelector("[data-test-field='itemDescription']");
    private By _byStatusContainer = By.Id("statusContainer");
    private By _bySelectLowestPriceButton = By.Id("selectLowestPriceButton");

    #endregion

    #region Methods

    public void ClickApplySelectionsButton() => ActionsHelper.Click(_byApplySelectionsButton);

    public void ClickSelectLowestPriceButton() => ActionsHelper.Click(_bySelectLowestPriceButton);

    public void WaitUntilItemDescriptionVisible() => WaitHelper.WaitUntilElementIsVisible(_byItemDescription);

    public void WaitUntilStatusContainerVisible() => WaitHelper.WaitUntilElementIsVisible(_byStatusContainer);

    public void WaitUntilStatusContainerInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byStatusContainer, 80000);

    #endregion

  }
}
