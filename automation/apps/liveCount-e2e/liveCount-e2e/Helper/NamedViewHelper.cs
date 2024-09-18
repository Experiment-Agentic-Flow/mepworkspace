using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;

namespace liveCount_e2e.Helper
{
  public class NamedViewHelper
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;

    #endregion Private Variables

    #region Constructor

    public NamedViewHelper
      (
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage
       )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
    }

    #endregion Constructor

    public void AccessSavedNamedViewByIndex(int index)
    {
      _canvasLeftHandNavigationToolbarPage.ClickSavedNamedViewText(index);
      _canvasLeftHandNavigationToolbarPage.ClickCloseLeftHandSidePanelButton();
    }

    public void CreateDuplicateNamedView(string viewName)
    {
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsTextField();
      _canvasLeftHandNavigationToolbarPage.SendKeysNamedViewsTextField(viewName);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsSaveButton();
      _canvasLeftHandNavigationToolbarPage.IsVisibleDuplicatedNamedViewWarning();
    }

    public void CreateNamedView(string viewName)
    {
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsButton();
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsTextField();
      _canvasLeftHandNavigationToolbarPage.SendKeysNamedViewsTextField(viewName);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsSaveButton();
      _canvasLeftHandNavigationToolbarPage.WaitUntilVisibilityOfSavedNamedViewRow();
    }

    public void DeleteNamedViewByIndex(int index)
    {
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsButton();
      _canvasLeftHandNavigationToolbarPage.MoveToNamedViewRow(index);
      _canvasLeftHandNavigationToolbarPage.ClickDeleteNamedViewButton(index);
    }
  }
}
