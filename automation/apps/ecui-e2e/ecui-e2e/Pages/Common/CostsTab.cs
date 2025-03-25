using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.Common
{
  public class CostsTab : BasePageModel
  {
    public CostsTab(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byCostLabels = By.CssSelector("span[id*=':COSTLABEL']");
    private By _byProductivity = By.CssSelector("input[id*=':conversionByUnit']");
    private By _byRate = By.CssSelector("input[id*=':rate']");

    #endregion // By Locators

    #region // Methods

    public void EnterProductivity(int index, double value)
    {
      WaitHelper.WaitUntilElementIsVisible(_byProductivity);
      ActionsHelper.SendKeys(_byProductivity, value.ToString(), index);
    }
    public void EnterRate(int index, double value) => ActionsHelper.SendKeys(_byRate, value.ToString(), index);
    public string GetCostTypeLabel(int index) => ActionsHelper.ReturnText(_byCostLabels, index);
    #endregion // Methods
  }
}
