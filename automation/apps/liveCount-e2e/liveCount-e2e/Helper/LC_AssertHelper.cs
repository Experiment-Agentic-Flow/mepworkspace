using liveCount_e2e.TestData.Circle;
using liveCount_e2e.TestData.Dimension;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Helper
{
  public class LC_AssertHelper
  {
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;


    public LC_AssertHelper(GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage, ScenarioContext scenarioContext)
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }
    public void CircleAssertHelper(CircleAreaPerimeter scaleChangeData)
    {
      Assert.Equal(scaleChangeData.area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(scaleChangeData.perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

    public void DimensionAssertHelper(DimensionData dimensionData, string defaultTotalLength = null, string polarModeTotalLength = null, string moveTotalLength = null)
    {
      Assert.Equal(dimensionData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(dimensionData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(dimensionData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(dimensionData.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(dimensionData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(dimensionData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(dimensionData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());

      if (!string.IsNullOrWhiteSpace(defaultTotalLength))
      {
        Assert.Equal(defaultTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      }
      if (!string.IsNullOrWhiteSpace(polarModeTotalLength))
      {
        Assert.Equal(polarModeTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      }
      if (!string.IsNullOrWhiteSpace(moveTotalLength))
      {
        Assert.Equal(moveTotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
      }
    }
  }
}
