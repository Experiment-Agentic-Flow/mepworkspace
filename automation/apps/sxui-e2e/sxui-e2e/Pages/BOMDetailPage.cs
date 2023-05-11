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

    private By _byBOMComponentIdGouping = By.Id("bomComponentIdGrouping");
    private By _byCheckbox = By.CssSelector(".dx-checkbox-icon");
    private By _byColumnGrouping = By.Id("columnGrouping");
    private By _byGetPricesButton = By.Id("bom-get-supplier-pricesContainer");
    private By _byOrderButton = By.Id("bom-open-order-page");

    #endregion By Locators

    #region Methods

    public void ClickCheckbox() => ActionsHelper.Click(_byCheckbox, index: 0);

    public void ClickGetPricesButton() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickOrderButton() => ActionsHelper.Click(_byOrderButton);

    public void WaitUntilBOMGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byBOMComponentIdGouping);

    public void WaitUntilCheckBoxVisible() => WaitHelper.WaitUntilElementIsVisible(_byCheckbox);

    public void WaitUntilColumnGroupingVisible() => WaitHelper.WaitUntilElementIsVisible(_byColumnGrouping);

    #endregion Methods
  }
}
