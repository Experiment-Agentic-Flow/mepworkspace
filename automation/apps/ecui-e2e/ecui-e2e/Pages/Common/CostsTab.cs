using MEP.automation.core;
using MEP.automation.core.Pages;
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

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _productivity => WebDriver.FindElements(_byProductivity);
    private IReadOnlyCollection<IWebElement> _rate => WebDriver.FindElements(_byRate);
    private IReadOnlyCollection<IWebElement> _unitCost => WebDriver.FindElements(_byUnitCost);
    private IReadOnlyCollection<IWebElement> _costLabels => WebDriver.FindElements(_byCostLabels);

    // Methods

    public void EnterProductivity(int index, double value)
    {
      WaitHelper.WaitUntilElementIsVisible(_byProductivity);
      ActionsHelper.SendKeys(_productivity.ElementAt(index), value.ToString());
    }

    public double GetProductivity(int index)
    {
      double productivity;
      try
      {
        productivity = Convert.ToDouble(ActionsHelper.ReturnAttributeValue(_productivity.ElementAt(index), _byProductivity, "title"));
      }
      catch (Exception)
      {
        throw;
      }
      return productivity;
    }

    public void EnterRate(int index, double value) => ActionsHelper.SendKeys(_rate.ElementAt(index), value.ToString());

    public double GetRate(int index)
    {
      double rate;
      try
      {
        rate = Convert.ToDouble(ActionsHelper.ReturnAttributeValue(_rate.ElementAt(index), _byRate, "title"));
      }
      catch (Exception)
      {
        throw;
      }
      return rate;
    }

    public double GetUnitCost(int index)
    {
      double unitCost;
      if (Double.TryParse(ActionsHelper.ReturnAttributeValue(_unitCost.ElementAt(index), _byUnitCost, "title"), out unitCost))
      {
        return unitCost;
      }
      else
      {
        return 0;
      }
    }

    public string GetCostTypeLabel(int index) => ActionsHelper.ReturnText(_costLabels.ElementAt(index), _byCostLabels);
  }
}
