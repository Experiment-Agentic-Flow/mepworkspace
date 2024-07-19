using MEP.automation.core;
using MEP.automation.graphicalTakeoff.Pages;
using System.Threading;

namespace MEP.automation.graphicalTakeoff.Helper
{
  public class GraphicalTakeoffAnnotationSidePanelHelper
  {
    #region Private Variables

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
    private GraphicalTakeoffWorkspacePage _graphicalTakeoffWorkspacePage;
    private WebDriverManager _webDriverManager;

    #endregion Private Variables

    #region Constructor

    public GraphicalTakeoffAnnotationSidePanelHelper
      (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage,
      GraphicalTakeoffWorkspacePage graphicalTakeoffWorkspacePage,
      WebDriverManager WebDriverManager
      )
    {
      _webDriverManager = WebDriverManager;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _graphicalTakeoffWorkspacePage = graphicalTakeoffWorkspacePage;
    }

    #endregion Constructor

    public void CreateNewJobStyleFromCanvas(string styleName, string pointSize, string linePattern, string strokeWidth)
    {
      UpdateCanvasStyleProperties(pointSize, linePattern, strokeWidth);
      _graphicalTakeoffAnnotationSidePanelPage.ClickSaveAsNewStyleButton();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysJobStyleNameField(styleName);
      _graphicalTakeoffAnnotationSidePanelPage.ClickSaveStyleChangesButton();
    }

    public void SetAnnotationDescription(string description)
    {
      _graphicalTakeoffAnnotationSidePanelPage.ClickAnnotationDescriptionField();
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysAnnotationDescriptionField(description);
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
    }

    public void UpdateCanvasStyleProperties(string pointSize, string linePattern, string strokeWidth)
    {
      // the thread sleeps are needed to allow the canvas to update the style properties of the annotation
      // and have them reflected in the side panel to be retained on the save
      // TO DO : find a way to remove the thread sleeps

      _graphicalTakeoffAnnotationSidePanelPage.SendKeysPointSizeField(pointSize);
      Thread.Sleep(2000);
      _graphicalTakeoffAnnotationSidePanelPage.ClickLinePatternDropdown();
      _graphicalTakeoffAnnotationSidePanelPage.ClickSpecificLinePatternInDropdown(linePattern);
      Thread.Sleep(2000);
      _graphicalTakeoffAnnotationSidePanelPage.SendKeysStrokeWidthField(strokeWidth);
      Thread.Sleep(2000);
    }

    public void UpdateWorkspaceScaleAnnotationSidePanel(string unitOfMeasure)
    {
      Thread.Sleep(2000);
      _graphicalTakeoffWorkspacePage.ClickUpdateWorkspaceScaleDropdown();
      Thread.Sleep(2000);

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
