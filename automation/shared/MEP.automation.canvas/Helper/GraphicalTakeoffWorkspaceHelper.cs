using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffWorkspaceHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;

    public GraphicalTakeoffWorkspaceHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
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
        _graphicalTakeoffWorkspacePage.ClickSpecificScaleInWorkspaceDropdown(scale);
      }
      _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceSaveButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCreateWorkspaceModal();
    }

    public void CalibrateWorkspaceScale(int[] xyCoords2, string distance)
    {
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
      _graphicalTakeoffWorkspacePage.SendKeysCalibrateWorkspaceDistanceInputField(distance);
      _graphicalTakeoffWorkspacePage.ClickSetCalibratedScaleButton();
    }

    public void CreateCalibratedWorkspaceWithParameters(int[] xyCoords2, string distance, string name = null, string scale = null)
    {
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCreateWorkspaceModal();
      if (name != null)
      {
        _graphicalTakeoffWorkspacePage.SendKeysCreateWorkspaceNameField(name);
      }
      if (scale != null)
      {
        _graphicalTakeoffWorkspacePage.ClickCreateWorkspaceScaleDropdown();
        _graphicalTakeoffWorkspacePage.ClickSpecificScaleInWorkspaceDropdown(scale);
      }
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCreateWorkspaceModal();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
      _graphicalTakeoffWorkspacePage.SendKeysCalibrateWorkspaceDistanceInputField(distance);
      _graphicalTakeoffWorkspacePage.ClickSetCalibratedScaleButton();
    }

  }
}
