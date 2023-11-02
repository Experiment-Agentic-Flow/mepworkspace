using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.Common
{
  public class CostsTab : BasePageModel
  {
    public CostsTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byProductivity = By.CssSelector("input[id*=':conversionByUnit']");
    private By _byRate = By.CssSelector("input[id*=':rate']");
    private By _byUnitCost = By.CssSelector("input[id*=':unitCost']");
    private By _byCostLabels = By.CssSelector("span[id*=':COSTLABEL']");

    // Methods

    public void EnterProductivity(int index, double value)
    {
      WaitHelper.WaitUntilElementIsVisible(_byProductivity);
      ActionsHelper.SendKeys(_byProductivity, value.ToString(), index);
    }

    public double GetProductivity(int index)
    {
      double productivity;
      if (Double.TryParse(ActionsHelper.ReturnAttributeValue(_byUnitCost, "title", index), out productivity))
      {
        return productivity;
      }
      else
      {
        return 0;
      }
    }

    public void EnterRate(int index, double value) => ActionsHelper.SendKeys(_byRate, value.ToString(), index);

    public double GetRate(int index)
    {
      double rate;
      if (Double.TryParse(ActionsHelper.ReturnAttributeValue(_byUnitCost, "title", index), out rate))
      {
        return rate;
      }
      else
      {
        return 0;
      }
    }

    public double GetUnitCost(int index)
    {
      double unitCost;
      if (Double.TryParse(ActionsHelper.ReturnAttributeValue(_byUnitCost, "title", index), out unitCost))
      {
        return unitCost;
      }
      else
      {
        return 0;
      }
    }

    public string GetCostTypeLabel(int index) => ActionsHelper.ReturnText(_byCostLabels, index);
  }
}
