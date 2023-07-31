using liveCount_e2e.TestData.GeneralDrawData;
using liveCount_e2e.TestData.LinkedArea;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedArea.Move
{
  [Binding]
  internal class MoveLinkedAreaAnnotationFeatureSteps
  {

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    public MoveLinkedAreaAnnotationFeatureSteps
     (
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
    }

    [Then(@"the estimator validates the linked area drawn on default layer and style via the Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedAreaDrawnOnDefaultLayerAndStyleViaTheAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
    {
      var expectedDefaultLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesGeneralImperialMetricLinkedArea();
      var expectedDefaultData = GeneralDrawData.GetAnnotationPropertiesDefault();

      LinkedAreaDrawData expectedLinkedAreaData;
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
          break;

        case "Imperial (feet, inches)|end":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
          break;

        case "Metric (centimeters, meters)|start":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();
          break;

        case "Metric (centimeters, meters)|end":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedDefaultData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedDefaultData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedDefaultData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedDefaultData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedDefaultData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedDefaultData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedDefaultData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedDefaultLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedLinkedAreaData.MovedAnnotationArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedLinkedAreaData.MovedAnnotationPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }

      [Then(@"the estimator validates the linked area drawn on custom layer and style via Annotation Properties Side Panel for (.*) and (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedAreaDrawnOnCustomLayerAndStyleViaAnnotationPropertiesSidePanelForAnd(string unitOfMeasure, string point)
    {
      var expectedDefaultLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesGeneralImperialMetricLinkedArea();
      var expectedCustomData = GeneralDrawData.GetAnnotationPropertiesCustom();

      LinkedAreaDrawData expectedLinkedAreaData;
      switch (unitOfMeasure + "|" + point)
      {
        case "Imperial (feet, inches)|start":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
          break;

        case "Imperial (feet, inches)|end":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesImperialLinkedArea();
          break;

        case "Metric (centimeters, meters)|start":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();
          break;

        case "Metric (centimeters, meters)|end":
          expectedLinkedAreaData = LinkedAreaDrawData.GetAnnotationPropertiesMetriclLinkedArea();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedCustomData.Style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(expectedCustomData.Layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(expectedDefaultLinkedAreaData.AnnotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(expectedCustomData.UserName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      Assert.Equal(expectedCustomData.FillColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextFillColorValue());
      Assert.Equal(expectedCustomData.OutlineColor, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextOutlineColorValue());
      Assert.Equal(expectedCustomData.LineStyle, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLineStyleValueField());
      Assert.Equal(expectedCustomData.StrokeWidth, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStrokeWidthValueField());
      Assert.Equal(expectedCustomData.Transparency, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTransparency());
      Assert.Equal(expectedDefaultLinkedAreaData.LinkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(expectedLinkedAreaData.MovedAnnotationArea, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAreaQuantity());
      Assert.Equal(expectedLinkedAreaData.MovedAnnotationPerimeter, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextPerimeterQuantity());
    }
  }
}
