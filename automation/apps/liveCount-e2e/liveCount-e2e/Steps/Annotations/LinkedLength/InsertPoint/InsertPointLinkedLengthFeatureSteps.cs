using liveCount_e2e.TestData.LinkedLength.InsertPoint;
using MEP.automation.graphicalTakeoff.Pages;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.InsertPoint
{
  [Binding]
  class InsertPointLinkedLengthFeatureSteps
  {

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    public InsertPointLinkedLengthFeatureSteps
      (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the linked length with inserted point by the Annotation Properties Side Panel for (.*)")]
    public void ThenTheEstimatorValidatesTheLinkedLengthWithInsertedPointByTheAnnotationPropertiesSidePanelFor(string unitOfMeasure)
    {

      var expectedDefaultInsertPointTakeoffData = InsertPointLinkedLengthData.GetAnnotationGeneralImperialMetricLinkedLength();

      InsertPointLinkedLengthData expectedInsertPointTakeoffData;
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          expectedInsertPointTakeoffData = InsertPointLinkedLengthData.GetAnnotationImperialLinkedLength();
          break;

        case "Metric (centimeters, meters)":
          expectedInsertPointTakeoffData = InsertPointLinkedLengthData.GetAnnotationMetriclLinkedLength();
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          return;
      }

      Assert.Equal(expectedDefaultInsertPointTakeoffData.TotalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
      Assert.Equal(expectedDefaultInsertPointTakeoffData.TotalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
      Assert.Equal(expectedInsertPointTakeoffData.TotalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());

    }
  }
}
