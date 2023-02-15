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
   
    private By _byBigBlueSpinner = By.ClassName("mep-spinner");
    private By _byCheckbox = By.ClassName("dx-checkbox-icon");
    private By _byGetPricesButton = By.Id("bom-get-supplier-pricesContainer");
    private By _byOrderButton = By.Id("bom-open-order-page");
    private By _bySupplier = By.CssSelector("div[data-test-field=supplierName]");

    #endregion

    #region Methods

    public void AddSupplier() => ActionsHelper.SendKeys("Trimble Dev Testing - Distributor 3");   

    public void ClickCheckbox() => ActionsHelper.Click(_byCheckbox, index: 0);

    public void ClickGetPricesButton() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickItem(int index) => ActionsHelper.Click(_bySupplier, index: index);

    public void ClickOrderButton() => ActionsHelper.Click(_byOrderButton);

    public int ReturnNumberOfItems() => ActionsHelper.ReturnCount(_bySupplier);    

    public void WaitForBigBlueSpinnerSpinnerToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byBigBlueSpinner);

    #endregion

  }
}
