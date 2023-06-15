using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasScaleHelper
  {
    private WebDriverManager _webDriverManager;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;

    public CanvasScaleHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasScaleDropdownPage = new CanvasScaleDropdownPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffWorkspacePage = new GraphicalTakeoffWorkspacePage(_webDriverManager);
    }

    public void CalibrateDrawingScale(int[] xyCoords2, string distance)
    {
      _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
      _canvasScaleDropdownPage.ClickCalibrateDrawingScaleButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCreateWorkspaceModal();
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCalibrateWorkspaceScaleModal();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords2);
      _graphicalTakeoffWorkspacePage.SendKeysCalibrateWorkspaceDistanceInputField(distance);
      _graphicalTakeoffWorkspacePage.ClickSetCalibratedScaleButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCalibrateWorkspaceScaleModal();
    }
  }
}
