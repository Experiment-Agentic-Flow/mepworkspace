using MEP.automation.core;
using OpenQA.Selenium;

namespace MEP.automation.pricing.Pages
{
  public class PickSuppliersPage : BasePageModel
  {
    public PickSuppliersPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By Locators

    private By _byAlternatesSwitch = By.Id("toggle");
    private By _byAlternatesSwitchOn = By.CssSelector(".dx-switch-on-value");
    private By _byCheckbox = By.CssSelector(".dx-checkbox-icon");
    private By _byGetPricesButton = By.Id("btnGetPrices");
    private By _byPageHeader = By.Id("priceSettingsTitle");
    private By _bySupplierAddressColumnHeader = By.CssSelector("[data-test-header='distributorAddress']");
    private By _bySupplierName = By.CssSelector("[data-test-field='distributor.name']");
    private By _bySupplierNameColumnHeader = By.CssSelector("[data-test-header='distributor.name']");

    #endregion By Locators

    #region Methods

    public void ClickAlternatesSwitch() => ActionsHelper.Click(_byAlternatesSwitch);

    public void ClickGetPrices() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickSupplierCheckbox(int index) => ActionsHelper.Click(_byCheckbox, index: index);

    public int ReturnNumberOfSuppliers() => ActionsHelper.ReturnCount(_bySupplierName);

    public string ReturnPageHeader() => ActionsHelper.ReturnText(_byPageHeader);

    public string ReturnSupplierAddressColumnHeader() => ActionsHelper.ReturnText(_bySupplierAddressColumnHeader);

    public string ReturnSupplierName(int index) => ActionsHelper.ReturnText(_bySupplierName, index: index);

    public string ReturnSupplierNameColumnHeader() => ActionsHelper.ReturnText(_bySupplierNameColumnHeader);

    public void WaitUntilAlternatesSwitchOnIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byAlternatesSwitchOn);

    #endregion Methods
  }
}
