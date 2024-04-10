using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;

namespace hcui_e2e.Pages.Closeout
{
  public class GeneralExpensesPage : BasePageModel
  {
    private By _byAddGeneralExpensesButton = By.Id("btnAddGeneralExpense");
    private By _byDeleteGeneralExpensesButton = By.Id("deleteGEImage");
    private By _byDescription = By.CssSelector("[data-test-field='generalExpense']");
    private By _byDescriptionTxtbox = By.CssSelector("[aria-colindex = '1'] [class='dx-texteditor-input']");
    private By _byCostTxtbox = By.CssSelector("[aria-colindex = '3'] [class='dx-texteditor-input']");
    private By _byInitialGeneralExpensesCost = By.CssSelector("div[class='closeout-footer-initialcost'] div[class='closeout-footer-value']");
    private By _byMarkupTxtbox = By.CssSelector("[aria-colindex = '7'] [class='dx-texteditor-input']");
    private By _byOverheadTxtbox = By.CssSelector("[aria-colindex = '6'] [class='dx-texteditor-input']");
    private By _byQuantityTxtbox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byGeneralExpensesviewLink = By.CssSelector("[ng-reflect-router-link='/estimate-closeout/general-exp']");
    private By _bySelectRowIndex = By.CssSelector("[aria-rowindex = '3'] [aria-colindex = '1']");
    private By _byTaxTxtbox = By.CssSelector("[aria-colindex = '5'] [class='dx-texteditor-input']");
    private By _byTotalCost = By.CssSelector("div[class='closeout-footer-totalcost'] div[class='closeout-footer-value']");

    public GeneralExpensesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    public void ClickAddGeneralExpensesButton() => ActionsHelper.Click(_byAddGeneralExpensesButton);

    public void ClickViewlinkinGeneralExpenses() => ActionsHelper.Click(_byGeneralExpensesviewLink);

    public void DeleteGeneralExpensesRow(int index) => ActionsHelper.Click(_byDeleteGeneralExpensesButton, index);

    public void EditDescription(string editDescription, int index)
    {
      ActionsHelper.Click(_bySelectRowIndex);
      ActionsHelper.IsElementVisible(_byDescriptionTxtbox, index);
      ActionsHelper.SendKeys(_byDescriptionTxtbox, editDescription + Keys.Tab);
    }

    public void EnterDescription(string description) => ActionsHelper.SendKeys(_byDescriptionTxtbox, description + Keys.Tab);

    public void EnterCost(string cost, int index)
    {
      ActionsHelper.IsElementVisible(_byCostTxtbox, index);
      ActionsHelper.SendKeys(_byCostTxtbox, cost + Keys.Tab);
    }

    public void EnterMarkup(string markup, int index)
    {
      ActionsHelper.IsElementVisible(_byMarkupTxtbox, index);
      ActionsHelper.SendKeys(_byMarkupTxtbox, markup + Keys.Enter);
    }

    public void EnterOverhead(string overhead, int index)
    {
      ActionsHelper.IsElementVisible(_byOverheadTxtbox, index);
      ActionsHelper.SendKeys(_byOverheadTxtbox, overhead + Keys.Tab);
    }

    public void EnterQuantity(string quantity, int index)
    {
      ActionsHelper.IsElementVisible(_byQuantityTxtbox, index);
      ActionsHelper.SendKeys(_byQuantityTxtbox, quantity + Keys.Tab);
    }

    public void EnterTax(string tax, int index)
    {
      ActionsHelper.IsElementVisible(_byTaxTxtbox, index);
      ActionsHelper.SendKeys(_byTaxTxtbox, tax + Keys.Tab);
    }

    public bool IsAddGeneralExpensesButtonVisible() => ActionsHelper.IsElementVisible(_byAddGeneralExpensesButton);

    public string ReturnInitialGeneralExpensesCostInFooter() => ActionsHelper.ReturnText(_byInitialGeneralExpensesCost);

    public int ReturnNoOfRowsInGrid() => ActionsHelper.ReturnCount(_byDescription, Times.TEN_SECONDS);

    public string ReturnGeneralExpensesTotalCostInFooter() => ActionsHelper.ReturnText(_byTotalCost);
  }
}
