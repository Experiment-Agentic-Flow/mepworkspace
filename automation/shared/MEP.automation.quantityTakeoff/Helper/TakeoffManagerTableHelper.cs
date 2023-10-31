using MEP.automation.core.Helpers;
using MEP.automation.quantityTakeoff.Pages;
using OpenQA.Selenium;

namespace MEP.automation.quantityTakeoff.Helper
{
  public class TakeoffManagerTableHelper
  {
    private ActionsHelper _actionsHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private WaitHelper _waitHelper;

    public TakeoffManagerTableHelper(TakeoffManagerTablePage takeoffManagerTablePage, ActionsHelper actionsHelper, WaitHelper waitHelper)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _actionsHelper = actionsHelper;
      _waitHelper = waitHelper;
    }

    // Show or hide a column in the takeoff manager table
    // by checking or unchecking the corresponding checkbox in the column picker menu
    public void SetColumnCheckboxStateInColumnPicker(string columnId)
    {
      // Clicking the column picker button to open the column picker menu
      _takeoffManagerTablePage.ClickColumnPickerButton();
      _takeoffManagerTablePage.WaitUntilColumnPickerPopoverIsVisible();

      // Though we wait until the column picker popover is visible,
      // the column picker menu is not fully loaded yet
      // so we need to wait for a few seconds before we can interact with the column picker menu
      _waitHelper.PowerNap("medium");

      var columnCheckbox = By.CssSelector("div[data-test='itemSelect'][id='" + columnId + "']");
      _actionsHelper.Click(columnCheckbox);

      // Clicking the column picker button again to close the column picker menu
      _takeoffManagerTablePage.ClickColumnPickerButton();
      _takeoffManagerTablePage.WaitUntilColumnPickerPopoverIsInvisible();
    }
  }
}
