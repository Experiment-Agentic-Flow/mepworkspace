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
    private By _byCostTxtBox = By.CssSelector("[aria-colindex = '3'] [class='dx-texteditor-input']");
    private By _byBurdenTxtBox = By.CssSelector("[aria-colindex = '4'] [class='dx-texteditor-input']");
    private By _byFringeTxtBox = By.CssSelector("[aria-colindex = '3'] [class='dx-texteditor-input']");
    private By _byQuantityTxtBox = By.CssSelector("[aria-colindex = '2'] [class='dx-texteditor-input']");
    private By _byFringe1TxtBox = By.CssSelector("[aria-colindex = '5'] [class='dx-texteditor-input']");
    private By _byDirectLaborContent = By.ClassName("direct-labor-content");
    private By _byAverageRatePerManHour = By.CssSelector(".closeout-footer-value");
    private By _byTotalHours = By.CssSelector(".closeout-footer-value");
    private By _byTotalLaborCost = By.CssSelector(".closeout-footer-value");
    private By _byBackToLaborLink = By.CssSelector("#estimateCloseout #btnBackToLabor");
    private By _byratetype = By.CssSelector("[role='combobox']");
    private By _byratetype2 = By.CssSelector("[role='option']");
    private By _byQuantity = By.CssSelector("[data-test-field=\"quantity\"]");
    private By _byDescription = By.CssSelector("[data-test-field=\"description\"]");
    private By _bydeleteicon = By.Id("deleteDirectLaborImage0"); 
    private By _byaddicon = By.Id("btnAddLabor");
    #endregion By locators

    #region methods
    public void EnterCost(string cost, int index)
    {
      ActionsHelper.IsElementVisible(_byCostTxtBox, index);
      ActionsHelper.SendKeys(_byCostTxtBox, cost + Keys.Tab);
      WaitHelper.PowerNap("large");
    }
    public void EnterCost(string cost)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.Click(_byCost);
      ActionsHelper.SendKeys(_byTextbox, cost + Keys.Tab);
    }
    public void EnterQuantity(string quantity, int index)
    {
      ActionsHelper.IsElementVisible(_byQuantityTxtBox, index);
      ActionsHelper.SendKeys(_byQuantityTxtBox, quantity + Keys.Tab);
      WaitHelper.PowerNap("large");
    }

    public void EnterDescription(string description)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.IsElementEnabled(_byDescription);
      ActionsHelper.Click(_byDescription);
      ActionsHelper.SendKeys(_byTextbox, description + Keys.Tab);
      WaitHelper.PowerNap("large");
    }

    public void EnterBurden(string burden, int index)
    {
      ActionsHelper.IsElementVisible(_byBurdenTxtBox, index);
      ActionsHelper.SendKeys(_byBurdenTxtBox, burden + Keys.Tab);
      WaitHelper.PowerNap("large");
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

    public void EnterFringe(string fringe, int index)
    {
      WaitHelper.PowerNap("large");
      ActionsHelper.IsElementVisible(_byFringe1TxtBox, index);
      ActionsHelper.SendKeys(_byFringe1TxtBox, fringe + Keys.Tab);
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

    public void ClickRateTypeDropdown() => ActionsHelper.Click(_byratetype);

    public void ClickCalculatedCrewRate() => ActionsHelper.Click(_byratetype2);

    public void ClickDeleteIcon() => ActionsHelper.Click(_bydeleteicon);

    public void ClickAddDirectLabor() => ActionsHelper.Click(_byaddicon);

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

    public string ReturnQuantity()
    {
      string qty = ActionsHelper.ReturnText(_byQuantity);
      return qty;
    }
    public string ReturnDescription()
    {
      string desc = ActionsHelper.ReturnText(_byDescription);
      return desc;
    }
    #endregion methods
  }
}
