using MEP.automation.core.Helpers;
using OpenQA.Selenium;

namespace vnui_e2e.Helper.TakeoffManager
{
  public class TakeoffManagerTableHelper
  {
    private ActionsHelper _actionsHelper;

    public TakeoffManagerTableHelper(ActionsHelper actionsHelper)
    {
      _actionsHelper = actionsHelper;
    }

    #region

    public decimal GetQuantityGridCellValueByIndex(string quantityCellName, int index)
    {
      var quantityCell = By.CssSelector("div[data-test-field^='" + quantityCellName + "']");
      string text = _actionsHelper.ReturnText(quantityCell, index);
      return Math.Round(decimal.Parse(text), 2);
    }

    #endregion
  }
}
