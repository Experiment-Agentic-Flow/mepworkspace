using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;

namespace liveCount_e2e.Helper
{
  public class NamedViewHelper
  {
    #region Private Variables

    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public NamedViewHelper
      (
        CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
        WaitHelper waitHelper
       )
    {
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _waitHelper = waitHelper;
    }

    #endregion Constructor

    public void CreateDuplicateNamedView(string viewName)
    {
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsTextField();
      _canvasLeftHandNavigationToolbarPage.SendKeysNamedViewsTextField(viewName);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsSaveButton();
      _waitHelper.PowerNap("large");
    }

    public void CreateNamedView(string viewName)
    {
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsButton();
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsTextField();
      _canvasLeftHandNavigationToolbarPage.SendKeysNamedViewsTextField(viewName);
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsSaveButton();
      _waitHelper.PowerNap("large");
    }

    public void DeleteNamedViewByIndex(int index)
    {
      _canvasLeftHandNavigationToolbarPage.ClickNamedViewsButton();
      _canvasLeftHandNavigationToolbarPage.MoveToNamedViewRow(index);
      _waitHelper.PowerNap();
      _canvasLeftHandNavigationToolbarPage.ClickDeleteNamedViewButton(index);
    }

    public void AccessSavedNamedViewByIndex(int index)
    {
      _canvasLeftHandNavigationToolbarPage.ClickSavedNamedViewText(index);
      _canvasLeftHandNavigationToolbarPage.ClickCloseLeftHandSidePanelButton();
    }
  }
}
