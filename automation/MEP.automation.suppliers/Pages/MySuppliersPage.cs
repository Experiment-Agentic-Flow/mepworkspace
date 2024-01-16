using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.suppliers.Pages
{
  public class MySuppliersPage : BasePageModel
  {
    public MySuppliersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byERPVendorCodeHeader = By.CssSelector("[data-test-header='vendorCode']");
    private By _byStatusChangeDateHeader = By.CssSelector("[data-test-header='statusUtc']");
    private By _byStatusHeader = By.CssSelector("[data-test-header='status']");
    private By _bySupplierAddressHeader = By.CssSelector("[data-test-header='distributorAddress']");
    private By _bySupplierNameHeader = By.CssSelector("[data-test-header='distributor.name']");

    #endregion By Locators

    #region Methods

    public string ReturnERPVendorCodeHeader() => ActionsHelper.ReturnText(_byERPVendorCodeHeader);

    public string ReturnStatusChangeDateHeader() => ActionsHelper.ReturnText(_byStatusChangeDateHeader);

    public string ReturnStatusHeader() => ActionsHelper.ReturnText(_byStatusHeader);

    public string ReturnSupplierAddressHeader() => ActionsHelper.ReturnText(_bySupplierAddressHeader);

    public string ReturnSupplierNameHeader() => ActionsHelper.ReturnText(_bySupplierNameHeader);

    #endregion Methods
  }
}
