using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.MySuppliers
{
  public class MySuppliersPage : BasePageModel
  {
    private By _byAddSupplierButton = By.Id("addDistributor");
    private By _byApprovedStatus = By.Id("chipText");
    private By _byDeleteButton = By.Id("deleteContainer");
    private By _bySupplierName = By.CssSelector("[data-test-field=\"distributor.name\"]");

    public MySuppliersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    public int ApprovedSuppliersCount() => ActionsHelper.ReturnCount(_byApprovedStatus);

    public string GetApprovedStatusText(int index) => ActionsHelper.ReturnText(_bySupplierName, index: index);

    public void IsAddSupplierButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byAddSupplierButton);

    public void IsDeleteButtonEnabled() => ActionsHelper.IsElementEnabled(_byDeleteButton, Times.THREE_SECONDS); // by default it should be diabled hence setting the timer to 3 seconds since it will fail
  }
}
