using MEP.automation.core;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;

namespace hcui_e2e.Pages.Closeout
{
  public class DirectLaborPage : BasePageModel
  {
    public DirectLaborPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region By locators

    private By _byCost = By.CssSelector("[data-test-field=\"cost\"]");
    private By _byBurden = By.CssSelector("[data-test-field=\"burden\"]");
    private By _byFringe = By.CssSelector("[data-test-field=\"fringe\"]");
    private By _byFringe2 = By.CssSelector("[aria-label=\"Column Fringe\"]");
    private By _byTotal = By.CssSelector("[data-test-field=\"total\"]");
    private By _byTextbox = By.CssSelector(".dx-texteditor-input-container .dx-texteditor-input");
    private By _byCostTxtBox = By.CssSelector("[aria-colindex = '1'] [class='dx-texteditor-input']");
    private By _byBurdenTxtBox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byFringeTxtBox = By.CssSelector("[aria-colindex = '3'] [class='dx-texteditor-input']");
    private By _byDirectLaborContent = By.ClassName("direct-labor-content");
    private By _byAverageRatePerManHour = By.CssSelector(".closeout-footer-value");
    private By _byTotalHours = By.CssSelector(".closeout-footer-value");
    private By _byTotalLaborCost = By.CssSelector(".closeout-footer-value");
    private By _byBackToLaborLink = By.CssSelector("#estimateCloseout #btnBackToLabor");

    #endregion By locators

    #region methods

    public void EnterCost(string cost)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byCost);
      ActionsHelper.SendKeys(_byTextbox, cost + Keys.Tab);
    }

    public void EnterBurden(string burden)
    {
      ActionsHelper.IsElementEnabled(_byBurden);
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byBurden);
      ActionsHelper.SendKeys(_byTextbox, burden);
    }

    public void EnterFringe(string fringe)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byFringe);
      if (ActionsHelper.IsElementEnabled(_byFringe, Times.FIVE_SECONDS))
      {
        ActionsHelper.Click(_byFringe);
      }
      else if (ActionsHelper.IsElementEnabled(_byFringe2, Times.FIVE_SECONDS))
      {
        ActionsHelper.Click(_byFringe2);
        WaitHelper.PowerNap("large");
        ActionsHelper.Click(_byFringe);
      }
      ActionsHelper.SendKeys(_byFringeTxtBox, fringe + Keys.Tab);
      WaitHelper.PowerNap("large");
    }

    public void WaitUntilDirectLaborContentIsVisible() => ActionsHelper.IsElementVisible(_byDirectLaborContent);

    public string ReturnAverageRatePerManHour()
    {
      List<string> averageRatePerManHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byAverageRatePerManHour);
      return averageRatePerManHours[0];
    }

    public string ReturnTotalHours()
    {
      List<string> totalHours = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalHours);
      return totalHours[1];
    }

    public string ReturnTotalLaborCost()
    {
      List<string> totalLaborCost = ActionsHelper.ReturnTextFromWebElementsCollection(_byTotalLaborCost);
      return totalLaborCost[2];
    }

    public void ClickBackToLaborLink() => ActionsHelper.Click(_byBackToLaborLink);
    public string ReturnCost()
    {
      string cost = ActionsHelper.ReturnText(_byCost);
      return cost;
    }
    public string ReturnBurden()
    {
      string burden = ActionsHelper.ReturnText(_byBurden);
      return burden;
    }
    public string ReturnFringe()
    {
      string fringe = ActionsHelper.ReturnText(_byFringe);
      return fringe;
    }
    public string ReturnTotal()
    {
      string total = ActionsHelper.ReturnText(_byTotal);
      return total;
    }

    #endregion methods
  }
}
