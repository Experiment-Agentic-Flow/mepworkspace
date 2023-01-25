using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Pages;
using OpenQA.Selenium;
using System.Threading;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffWorkspaceHelper
  {
    private WebDriverManager _webDriverManager;
    private ActionsHelper _actionsHelper;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    public GraphicalTakeoffWorkspaceHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _actionsHelper = new ActionsHelper(_webDriverManager);
      _graphicalTakeoffWorkspacePage = new GraphicalTakeoffWorkspacePage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
    }

    public void CreateWorkspaceWithParameters(string name = null, string scale = null)
    {
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCreateWorkspaceModal();
      if (name != null)
      {
        _graphicalTakeoffWorkspacePage.SendKeysCreateWorkspaceNameField(name);
      }
      if (scale != null)
      {
        _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceScaleDropdown();
        if (scale == "1/32\" = 1'")
        {
          _graphicalTakeoffWorkspacePage.ClickCustomWorkspaceImperialScale();
        }
        else
        {
          _graphicalTakeoffWorkspacePage.ClickCustomWorkspaceMetricScale();
        }
      }
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCreateWorkspaceSaveButton();
      Thread.Sleep(500); // temporary solution until the select the workspace name from modal is removed.
      _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceSaveButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCreateWorkspaceModal();
    }

    public void CreateCalibratedWorkspaceWithParameters(int[] xyCoords2, string distance)
    {
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCreateWorkspaceModal();
      _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceScaleDropdown();
      _actionsHelper.PressDownArrowKey();
      _actionsHelper.PressPageDownKey();
      _actionsHelper.PressPageDownKey();
      _actionsHelper.PressPageDownKey();
      _graphicalTakeoffWorkspacePage.ClickCalibratedScaleInDropdown("Calibrated");
      _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceSaveButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCreateWorkspaceModal();
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCalibrateWorkspaceScaleModal();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
      _graphicalTakeoffWorkspacePage.SendKeysCalibrateWorkspaceDistanceInputField(distance);
      _graphicalTakeoffWorkspacePage.ClickSetCalibratedScaleButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCalibrateWorkspaceScaleModal();
    }
  }
}
