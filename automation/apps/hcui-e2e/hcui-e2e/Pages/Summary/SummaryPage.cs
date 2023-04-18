using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Summary
{
  public class SummaryPage : BasePageModel
  {

    public SummaryPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {

    }

    #region By locators

    private By _byDiscountMuliplier = By.CssSelector("[data-test-field='discountMultiplier']");
    private By _byFooterData = By.CssSelector("[class='dx-datagrid-summary-item dx-datagrid-text-content overall-total']");
    private By _byGenericInputGridCell = By.CssSelector("[class='dx-texteditor-input']");
    private By _byLabor = By.CssSelector("[data-test-field='labor']");
    private By _byNetPrice = By.CssSelector("[data-test-field='netPrice']");
    private By _byScrollbar = By.CssSelector("[class='dx-scrollable-scroll-content']");
    private By _byTotalPrice = By.CssSelector("[data-test-field='priceTotal']");

    #endregion

    #region Methods

    public void ClickDiscountMultiplierTextbox(int index) => ActionsHelper.Click(_byDiscountMuliplier, index: index);

    public void ClickLaborTextbox(int index) => ActionsHelper.Click(_byLabor, index: index);

    public void ClickNetPriceTextbox(int index) => ActionsHelper.Click(_byNetPrice, index: index);

    public void EnterDataInDiscountMultiplierTextbox(string value, int index) => ActionsHelper.SendKeys(_byGenericInputGridCell, value + Keys.Enter, index: index);

    public void EnterDataInLaborTextbox(string value, int index) => ActionsHelper.SendKeys(_byGenericInputGridCell, value + Keys.Enter, index: index);

    public void EnterDataInNetPriceTextbox(string value, int index) => ActionsHelper.SendKeys(_byGenericInputGridCell, value + Keys.Enter, index: index);

    public void MoveSummaryScrollbarToRight(int[] coords) => ActionsHelper.MoveScrollbar(_byScrollbar, coords);

    public string ReturnDiscountMultiplier(int index) => ActionsHelper.ReturnText(_byDiscountMuliplier, index: index);    

    public string ReturnNetPrice(int index) => ActionsHelper.ReturnText(_byNetPrice, index: index);

    public string ReturnTotalLaborInFooter() => ActionsHelper.ReturnText(_byFooterData, index: 1);

    public string ReturnTotalPrice(int index) => ActionsHelper.ReturnText(_byTotalPrice, index: index);

    public string ReturnTotalPriceInFooter() => ActionsHelper.ReturnText(_byFooterData, index: 0);

    #endregion
  }
}
