using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class BOMDetailPage : BasePageModel
  {
    public BOMDetailPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators
   
    private By _byBigBlueSpinner = By.CssSelector("[style='height: 96px; width: 96px; top: 50%; left: 50%; transform: translate(-50%, -50%); display: block;']");
    private By _byCheckbox = By.ClassName("dx-checkbox-icon");
    private By _byGetPricesButton = By.Id("bom-get-supplier-pricesContainer");
    private By _byOrderButton = By.Id("bom-open-order-page");

    #endregion

    #region Methods

    public void ClickCheckbox() => ActionsHelper.Click(_byCheckbox, index: 0);

    public void ClickGetPricesButton() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickOrderButton() => ActionsHelper.Click(_byOrderButton);

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);

    #endregion

  }
}
