using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class PickSuppliersPage : BasePageModel
  {
    public PickSuppliersPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byCheckbox = By.CssSelector(".dx-checkbox-icon");
    private By _byGetPricesButton = By.Id("btnGetPrices");
    private By _bySupplierName = By.CssSelector("[data-test-field='name']");

    #endregion

    #region Methods
   
    public void ClickGetPrices() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickSupplierCheckbox(int index) => ActionsHelper.Click(_byCheckbox, index: index);

    public int ReturnNumberOfSuppliers() => ActionsHelper.ReturnCount(_bySupplierName);

    public string ReturnSupplierName(int index) => ActionsHelper.ReturnText(_bySupplierName, index: index);

    #endregion
  }
}
