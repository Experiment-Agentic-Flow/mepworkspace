using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Pages;

namespace MEP.automation.quantityTakeoff.Helper
{
  public class TakeoffManagerTableHelper
  {
    private Spinners _spinner;
    private TakeoffManagerTablePage _takeoffManagerTablePage;

    public TakeoffManagerTableHelper(
      TakeoffManagerTablePage takeoffManagerTablePage,
      Spinners spinner)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _spinner = spinner;
    }

    public void DeleteTheCurrentView()
    {
      _takeoffManagerTablePage.ClickViewOptionsButton();
      _takeoffManagerTablePage.SelectDeleteViewFromViewOptionsMenu();
      _takeoffManagerTablePage.ClickDeleteViewButtonInConfirmationDialog();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void RemoveItemTypeGrouping()
    {
      _takeoffManagerTablePage.RemoveItemTypeGrouping();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void SaveTheCurrentViewAsANewView(string viewName)
    {
      _takeoffManagerTablePage.ClickViewOptionsButton();
      _takeoffManagerTablePage.SelectSaveAsFromViewOptionsMenu();
      _takeoffManagerTablePage.EnterViewNameInSaveAsPopup(viewName);
      _takeoffManagerTablePage.ClickSaveViewButtonInSaveAsPopup();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }
  }
}
