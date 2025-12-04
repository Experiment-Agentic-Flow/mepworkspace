using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class IndirectLaborPage : BasePageModel
  {
    public IndirectLaborPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byIndirectLaborContent = By.ClassName("indirect-labor-content");
    private By _byAddIndirectLaborButton = By.CssSelector(".indirect-labor-content #btnAddLabor");
    private By _byDescription = By.CssSelector("[data-test-field='description']");
    private By _byHours = By.CssSelector("[data-test-field='hours']");
    private By _byCost = By.CssSelector("[data-test-field='cost']");
    private By _byBurden = By.CssSelector("[data-test-field='burden']");
    private By _byFringe = By.CssSelector("[data-test-field='fringe']");
    private By _byTotal = By.CssSelector("[data-test-field=\"total\"] > div");
    private By _byDescriptionTxtbox = By.CssSelector("[aria-colindex = '1'] [class='dx-texteditor-input']");
    private By _byHoursTxtbox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byCostTxtbox = By.CssSelector("[aria-colindex = '3'] [class='dx-texteditor-input']");
    private By _byBurdenTxtbox = By.CssSelector("[aria-colindex = '4'] [class='dx-texteditor-input']");
    private By _byFringeTxtbox = By.CssSelector("[aria-colindex = '5'] [class='dx-texteditor-input']");
    private By _byHourlyCost = By.CssSelector("[data-test-field=\"hourlyCost\"]");
    private By _byTotalIndirectLaborHours = By.CssSelector(".closeout-footer-value");
    private By _byTotalIndirectLaborCost = By.CssSelector(".closeout-footer-value");
    private By _byBackToLaborLink = By.CssSelector("#estimateCloseout #btnBackToLabor");
    private By _bySelectRowIndex = By.CssSelector("[data-test-field=\"description\"]");
    private By _byDeleteIndirectLaborIcon = By.Id("deleteIndirectLaborImage");

    #endregion By locators

    #region methods

    public void WaitUntilIndirectLaborContentIsVisible() => ActionsHelper.IsElementVisible(_byIndirectLaborContent);

    public void ClickAddIndirectLaborButton() => ActionsHelper.Click(_byAddIndirectLaborButton);

    public void EnterDescription(string description) => ActionsHelper.SendKeys(_byDescriptionTxtbox, description + Keys.Tab);

    public void EditDescription(string editDescription, int index)
    {
      ActionsHelper.Click(_bySelectRowIndex, index);
      ActionsHelper.IsElementVisible(_byDescriptionTxtbox, index);
      ActionsHelper.SendKeys(_byDescriptionTxtbox, editDescription + Keys.Tab);
    }

    public void EnterHours(string hours, int index)
    {
      ActionsHelper.IsElementVisible(_byHoursTxtbox, index);
      ActionsHelper.SendKeys(_byHoursTxtbox, hours + Keys.Tab);
    }

    public void EnterCost(string cost, int index)
    {
      ActionsHelper.IsElementVisible(_byCostTxtbox, index);
      ActionsHelper.SendKeys(_byCostTxtbox, cost + Keys.Tab);
    }

    public void EnterBurden(string burden, int index)
    {
      ActionsHelper.IsElementVisible(_byBurdenTxtbox, index);
      ActionsHelper.SendKeys(_byBurdenTxtbox, burden);
    }

    public void EnterFringe(string fringe)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byFringe);
      ActionsHelper.SendKeys(_byFringeTxtbox, fringe + Keys.Tab);
    }

    public string ReturnDescription(int index)
    {
      List<string> description = ActionsHelper.ReturnTextFromWebElementsCollection(_byDescription);
      return description[index];
    }

    public string ReturnHours(int index)
    {
      List<string> hours = ActionsHelper.ReturnTextFromWebElementsCollection(_byHours);
      return hours[index];
    }

    public string ReturnCost(int index)
    {
      List<string> cost = ActionsHelper.ReturnTextFromWebElementsCollection(_byCost);
      return cost[index];
    }

    public string ReturnBurden(int index)
    {
      List<string> burden = ActionsHelper.ReturnTextFromWebElementsCollection(_byBurden);
      return burden[index];
    }

    public string ReturnFringe(int index)
    {
      List<string> fringe = ActionsHelper.ReturnTextFromWebElementsCollection(_byFringe);
      return fringe[index];
    }

    public string ReturnTotal(int index)
    {
      List<string> total = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotal);
      return total[index];
    }

    public string ReturnHourlyCost(int index)
    {
      List<string> hourlyCost = ActionsHelper.ReturnTextFromWebElementsCollection(_byHourlyCost);
      return hourlyCost[index];
    }

    public string ReturnTotalIndirectLaborHours()
    {
      List<string> totalIndirectLaborHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalIndirectLaborHours);
      return totalIndirectLaborHours[0];
    }

    public string ReturnTotalIndirectLaborCost()
    {
      List<string> totalIndirectLaborCost = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalIndirectLaborCost);
      return totalIndirectLaborCost[1];
    }

    public void ClickBackToLaborLink() => ActionsHelper.Click(_byBackToLaborLink);

    public void ClickDeleteIndirectLaborIcon(int index) => ActionsHelper.Click(_byDeleteIndirectLaborIcon, index);

    public int ReturnNoOfRowsInGrid() => ActionsHelper.ReturnCount(_byDescription, Times.TEN_SECONDS);

    #endregion methods
  }
}
