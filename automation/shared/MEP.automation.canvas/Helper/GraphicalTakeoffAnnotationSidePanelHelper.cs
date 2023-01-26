using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;


namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAnnotationSidePanelHelper
  {
    private WebDriverManager _webDriverManager;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;

    public GraphicalTakeoffAnnotationSidePanelHelper(WebDriverManager WebDriverManager)
    {
      _webDriverManager = WebDriverManager;
      _graphicalTakeoffWorkspacePage = new GraphicalTakeoffWorkspacePage(_webDriverManager);
    }

    public void UpdateWorkspaceScaleAnnotationSidePanel(string unitOfMeasure)
    {
      _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceScaleDropdown();

      if (unitOfMeasure == "Imperial (feet, inches)")
      {
        _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceImperialScale(); // 3/4"=1"
      }
      else
      {
        _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceMetricScale(); // 1:50
      }

    }
  }
}


