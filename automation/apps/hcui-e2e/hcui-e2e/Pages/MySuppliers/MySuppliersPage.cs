using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.MySuppliers
{
  public class MySuppliersPage : BasePageModel
  {
    private By _byAddSupplierButton = By.Id("addDistributor");
    private By _byChipText = By.CssSelector(".chip-text.text-truncate");
    private By _byDeleteButton = By.Id("deleteContainer");

    public MySuppliersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    public string GetApprovedSuppliersName(string supplierName, int index) => ActionsHelper.ReturnText(By.CssSelector("div[title='" + supplierName + "']"), index: index);

    public void IsAddSupplierButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byAddSupplierButton);

    public void IsDeleteButtonEnabled() => ActionsHelper.IsElementEnabled(_byDeleteButton, Times.THREE_SECONDS);

    public string ReturnChipText(int index) => ActionsHelper.ReturnText(_byChipText, index: index);

    public int ReturnChipTextCount() => ActionsHelper.ReturnCount(_byChipText);     // by default it should be diabled hence setting the timer to 3 seconds since it will fail
  }
}
