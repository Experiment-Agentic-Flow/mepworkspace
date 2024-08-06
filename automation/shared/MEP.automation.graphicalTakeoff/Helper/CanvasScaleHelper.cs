using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.core;
using MEP.automation.graphicalTakeoff.TestData;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class CanvasScaleHelper
  {
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasScaleDropdownPage _canvasScaleDropdownPage;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;
    private WebDriverManager _webDriverManager;

    public CanvasScaleHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _canvasScaleDropdownPage = new CanvasScaleDropdownPage(_webDriverManager);
      _canvasAnnotationHelper = new CanvasAnnotationHelper(_webDriverManager);
      _graphicalTakeoffWorkspacePage = new GraphicalTakeoffWorkspacePage(_webDriverManager);
    }

    public void CalibrateDrawingScale(PointCoords[] xyCoords, string distance)
    {
      _canvasScaleDropdownPage.ClickCanvasScaleDropdown();
      _canvasScaleDropdownPage.ClickCalibrateDrawingScaleButton();
      _graphicalTakeoffWorkspacePage.WaitForVisibilityOfCalibrateWorkspaceScaleModal();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCreateWorkspaceModal();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(xyCoords);
      _graphicalTakeoffWorkspacePage.SendKeysCalibrateWorkspaceDistanceInputField(distance);
      _graphicalTakeoffWorkspacePage.ClickSetCalibratedScaleButton();
      _graphicalTakeoffWorkspacePage.WaitForInvisibilityOfCalibrateWorkspaceScaleModal();
    }
  }
}
