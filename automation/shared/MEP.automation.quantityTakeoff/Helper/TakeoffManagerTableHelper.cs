using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Pages;
using OpenQA.Selenium;

namespace MEP.automation.quantityTakeoff.Helper
{
  public class TakeoffManagerTableHelper
  {
    private ActionsHelper _actionsHelper;
    private Spinners _spinner;
    private TakeoffManagerTablePage _takeoffManagerTablePage;

    public TakeoffManagerTableHelper(
      TakeoffManagerTablePage takeoffManagerTablePage,
      ActionsHelper actionsHelper,
      Spinners spinner)
    {
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _actionsHelper = actionsHelper;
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

    public void HideColumnFromTheCurrentView(string columnName)
    {
      _takeoffManagerTablePage.ClickColumnsOptionsButton();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      MoveColumnFromVisibleListToHiddenList(columnName);
      _takeoffManagerTablePage.ClickApplyChangesButtonColumnOptionsModal();
    }

    public void MoveColumnFromVisibleListToHiddenList(string columnName)
    {
      var removeIcon = By.XPath($"//as-split-area[@id='visiblePanelSplit']//descendant::label[contains(text(), '{columnName}')]//parent::div//child::div");
      _actionsHelper.Click(removeIcon);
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
