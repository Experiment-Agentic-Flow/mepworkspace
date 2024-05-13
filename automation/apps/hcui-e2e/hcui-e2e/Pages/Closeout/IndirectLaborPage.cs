using MEP.automation.core;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class IndirectLaborPage : BasePageModel
  {
    public IndirectLaborPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }
    private By _byIndirectLaborContent = By.ClassName("indirect-labor-content");
    private By _byAddIndirectLaborButton = By.Id("btnAddLabor");
    private By _byDescription = By.CssSelector("[data-test-field=\"description\"]");
    private By _byHours = By.CssSelector("[data-test-field=\"hours\"]");
    private By _byCost = By.CssSelector("[data-test-field=\"cost\"]");
    private By _byBurden = By.CssSelector("[data-test-field=\"burden\"]");
    private By _byFringe = By.CssSelector("[data-test-field=\"fringe\"]");
    private By _byTextbox = By.CssSelector(".dx-texteditor-input-container .dx-texteditor-input");
    private By _byHourlyCost = By.CssSelector("[data-test-field=\"hourlyCost\"]");
    private By _byTotalIndirectLaborHours = By.CssSelector(".closeout-footer-value");
    private By _byTotalIndirectLaborCost = By.CssSelector(".closeout-footer-value");
    private By _byBackToLaborLink = By.CssSelector("#estimateCloseout #btnBackToLabor");
    public void WaitUntilIndirectLaborContentIsVisible() => ActionsHelper.IsElementVisible(_byIndirectLaborContent);
    public void ClickAddIndirectLaborButton() => ActionsHelper.Click(_byAddIndirectLaborButton);
    public void EnterDescription(string description)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byDescription);
      ActionsHelper.SendKeys(_byTextbox, description + Keys.Tab);
    }
    public void EnterHours(string hours)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byHours);
      ActionsHelper.SendKeys(_byTextbox, hours + Keys.Tab);
    }
    public void EnterCost(string cost)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byCost);
      ActionsHelper.SendKeys(_byTextbox, cost + Keys.Tab);
    }
    public void EnterBurden(string burden)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byBurden);
      ActionsHelper.SendKeys(_byTextbox, burden + Keys.Tab);
    }
    public void EnterFringe(string fringe)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byFringe);
      ActionsHelper.SendKeys(_byTextbox, fringe + Keys.Tab);
    }
    public string ReturnHourlyCost()
    {
      List<string> averageRatePerManHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byHourlyCost);
      return averageRatePerManHours[4];
    }

    public string ReturnTotalIndirectLaborHours()
    {
      List<string> totalHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalIndirectLaborHours);
      return totalHours[1];
    }

    public string ReturnTotalIndirectLaborCost()
    {
      List<string> totalLaborCost = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalIndirectLaborCost);
      return totalLaborCost[2];
    }

    public void ClickBackToLaborLink() => ActionsHelper.Click(_byBackToLaborLink);
  }
}
