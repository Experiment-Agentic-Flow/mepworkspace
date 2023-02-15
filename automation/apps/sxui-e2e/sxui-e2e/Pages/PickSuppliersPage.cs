using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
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

    private By _byCheckbox = By.ClassName("dx-checkbox-icon");
    private By _byGetPricesButton = By.Id("btnGetPrices");
    private By _bySupplierName = By.CssSelector("[data-test-field='name']");
    //private By _bySupplierName = By.CssSelector("div[data-test-field=name]");


    #endregion

    #region Methods

    //public int ReturnNumberOfSuppliers() => ActionsHelper.ReturnCount(_bySupplierName);
    public void ClickGetPrices() => ActionsHelper.Click(_byGetPricesButton);

    public void ClickSupplierCheckbox(int index) => ActionsHelper.Click(_byCheckbox, index: index);

    public int ReturnNumberOfSuppliers() => ActionsHelper.ReturnCount(_bySupplierName);

    public string ReturnSupplierName(int index) => ActionsHelper.ReturnText(_bySupplierName, index: index);

    #endregion
  }
}
