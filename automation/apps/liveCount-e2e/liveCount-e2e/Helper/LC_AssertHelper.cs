using liveCount_e2e.TestData.Circle;
using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.GeneralDrawData;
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

    public void DimensionCommonDataAssertHelper(DimensionCommon dimensionCommonData)
    {
      Assert.Equal(dimensionCommonData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
    }
    public void DimensionLengthDataAssertHelper(string defaultTotalLength = null, string polarModeTotalLength = null, string moveTotalLength = null)
    {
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
    public void GeneralDefaultDataAssertHelper(DefaultCommonData defaultCommonData)
    {
      Assert.Equal(defaultCommonData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultCommonData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(defaultCommonData.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(defaultCommonData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(defaultCommonData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
    }
    public void GeneralCustomDataAssertHelper(CustomCommonData customCommonData)
    {
      Assert.Equal(customCommonData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(customCommonData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(customCommonData.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(customCommonData.lineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineColorValue());
      Assert.Equal(customCommonData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
    }
  }
}
