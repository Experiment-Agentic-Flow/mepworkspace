using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.MySuppliers
{
  public class MySuppliersPage : BasePageModel
  {
    private By _byAddSupplierButton = By.Id("addDistributor");
    private By _byApprovedStatus = By.CssSelector("[data-test-field=\"status\"] [ng-reflect-text=\"Approved\"]");
    private By _byDeleteButton = By.Id("deleteContainer");

    public MySuppliersPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    public int ApprovedSuppliersCount() => ActionsHelper.ReturnCount(_byApprovedStatus);

    public string GetApprovedSuppliersName(string supplierName) => ActionsHelper.ReturnText(By.CssSelector("div[title='" + supplierName + "']"));

    public void IsAddSupplierButtonDisplayed() => ActionsHelper.IsElementDisplayed(_byAddSupplierButton);

    public void IsDeleteButtonEnabled() => ActionsHelper.IsElementEnabled(_byDeleteButton, Times.THREE_SECONDS); // by default it should be diabled hence setting the timer to 3 seconds since it will fail
  }
}
