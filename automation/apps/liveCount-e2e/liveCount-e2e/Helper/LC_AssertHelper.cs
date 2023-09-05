using liveCount_e2e.TestData.Circle;
using liveCount_e2e.TestData.Dimension;
using liveCount_e2e.TestData.LinkedArea;
using liveCount_e2e.TestData.UnlinkedArea;
using MEP.automation.graphicalTakeoff.Pages;
using Microsoft.Identity.Client;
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

    public void LinkedAreaAssertHelper(LinkedAreaData linkedAreaData, string area = null, string movedAnnotationArea = null, string perimeter = null, string movedAnnotationPerimeter = null)
    {
      Assert.Equal(linkedAreaData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(linkedAreaData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(linkedAreaData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(linkedAreaData.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(linkedAreaData.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(linkedAreaData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(linkedAreaData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(linkedAreaData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(linkedAreaData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(linkedAreaData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());

      if (!string.IsNullOrWhiteSpace(area))
      {
        Assert.Equal(area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      }
      if (!string.IsNullOrWhiteSpace(movedAnnotationArea))
      {
        Assert.Equal(movedAnnotationArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      }
      if (!string.IsNullOrWhiteSpace(perimeter))
      {
        Assert.Equal(perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      }
      if (!string.IsNullOrWhiteSpace(movedAnnotationPerimeter))
      {
        Assert.Equal(movedAnnotationPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
      }
    }

      public void UnlinkedAreaAssertHelper(UnlinkedAreaData unlinkedAreaData, string area = null, string movedAnnotationArea = null, string perimeter = null, string movedAnnotationPerimeter = null)
      {
        Assert.Equal(unlinkedAreaData.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
        Assert.Equal(unlinkedAreaData.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
        Assert.Equal(unlinkedAreaData.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
        Assert.Equal(unlinkedAreaData.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
        Assert.Equal(unlinkedAreaData.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
        Assert.Equal(unlinkedAreaData.fillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
        Assert.Equal(unlinkedAreaData.outlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
        Assert.Equal(unlinkedAreaData.lineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
        Assert.Equal(unlinkedAreaData.strokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
        Assert.Equal(unlinkedAreaData.transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());

        if (!string.IsNullOrWhiteSpace(area))
        {
          Assert.Equal(area, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
        }
        if (!string.IsNullOrWhiteSpace(movedAnnotationArea))
        {
          Assert.Equal(movedAnnotationArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
        }
        if (!string.IsNullOrWhiteSpace(perimeter))
        {
          Assert.Equal(perimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
        }
        if (!string.IsNullOrWhiteSpace(movedAnnotationPerimeter))
        {
          Assert.Equal(movedAnnotationPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
        }
      }
    } 
  }


