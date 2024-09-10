using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class GeneralExpensesPage : BasePageModel
  {
    public GeneralExpensesPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byAddGeneralExpensesButton = By.Id("btnAddGeneralExpense");
    private By _byDeleteGeneralExpensesButton = By.Id("deleteGEImage");
    private By _byDescription = By.CssSelector("[data-test-field='generalExpense']");
    private By _byDescriptionTxtbox = By.CssSelector("[aria-colindex = '1'] [class='dx-texteditor-input']");
    private By _byCostTxtbox = By.CssSelector("[aria-colindex = '3'] [class='dx-texteditor-input']");
    private By _byCost = By.CssSelector("[data-test-field='cost']");
    private By _byInitialGeneralExpensesCost = By.CssSelector("div[class='closeout-footer-initialcost'] div[class='closeout-footer-value']");
    private By _byMarkupTxtbox = By.CssSelector("[aria-colindex = '7'] [class='dx-texteditor-input']");
    private By _byMarkup = By.CssSelector("[data-test-field='markup']");
    private By _byOverheadTxtbox = By.CssSelector("[aria-colindex = '6'] [class='dx-texteditor-input']");
    private By _byOverhead = By.CssSelector("[data-test-field='overhead']");
    private By _byQuantityTxtbox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byQuantity = By.CssSelector("[data-test-field='quantity']");
    private By _byGeneralExpensesviewLink = By.CssSelector(".final-pricing-title .clickable-text.view-button");
    private By _bySelectRowIndex = By.CssSelector("[aria-rowindex = '3'] [aria-colindex = '1']");
    private By _byTaxTxtbox = By.CssSelector("[aria-colindex = '5'] [class='dx-texteditor-input']");
    private By _byTax = By.CssSelector("[data-test-field='tax']");
    private By _byTotalCost = By.CssSelector("div[class='closeout-footer-totalcost'] div[class='closeout-footer-value']");

    #endregion By locators

    #region methods

    public void ClickAddGeneralExpensesButton() => ActionsHelper.Click(_byAddGeneralExpensesButton);

    public void ClickViewlinkinGeneralExpenses() => ActionsHelper.Click(_byGeneralExpensesviewLink, index: 1);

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

    public string ReturnCost(int index)
    {
      List<string> cost = ActionsHelper.ReturnTextFromWebElementsCollection(_byCost);
      return cost[index];
    }

    public string ReturnQuantity(int index)
    {
      List<string> quantity = ActionsHelper.ReturnTextFromWebElementsCollection(_byQuantity);
      return quantity[index];
    }

    public string ReturnDescription(int index)
    {
      List<string> description = ActionsHelper.ReturnTextFromWebElementsCollection(_byDescription);
      return description[index];
    }

    public string ReturnMarkup(int index)
    {
      List<string> markup = ActionsHelper.ReturnTextFromWebElementsCollection(_byMarkup);
      return markup[index];
    }

    public string ReturnOverhead(int index)
    {
      List<string> overhead = ActionsHelper.ReturnTextFromWebElementsCollection(_byOverhead);
      return overhead[index];
    }

    public string ReturnTax(int index)
    {
      List<string> tax = ActionsHelper.ReturnTextFromWebElementsCollection(_byTax);
      return tax[index];
    }

    #endregion methods
  }
}
