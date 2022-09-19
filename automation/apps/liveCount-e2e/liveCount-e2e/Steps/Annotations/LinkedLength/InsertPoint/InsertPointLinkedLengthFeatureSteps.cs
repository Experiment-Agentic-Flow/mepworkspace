using liveCount_e2e.TestData.LinkedLength.InsertPoint;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace liveCount_e2e.Steps.Annotations.InsertPoint
{
  [Binding]
  class InsertPointLinkedLengthFeatureSteps
  {
    //Annotation Properties Data - Imperial
    InsertPointImperial imperialLinked3SegmentInsertPoint = JsonConvert.DeserializeObject<List<InsertPointImperial>>(File.ReadAllText(@"TestData/LinkedLength/InsertPoint/Imperial.json"))[0];

    //Annotation Properties Data - Metric
    InsertPointMetric metricLinked3SegmentInsertPoint = JsonConvert.DeserializeObject<List<InsertPointMetric>>(File.ReadAllText(@"TestData/LinkedLength/InsertPoint/Metric.json"))[0];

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
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(imperialLinked3SegmentInsertPoint.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(imperialLinked3SegmentInsertPoint.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(imperialLinked3SegmentInsertPoint.totalSegments);
          break;

        case "Metric (centimeters, meters)":
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength().ShouldBe(metricLinked3SegmentInsertPoint.totalLength);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount().ShouldBe(metricLinked3SegmentInsertPoint.totalCount);
          _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments().ShouldBe(metricLinked3SegmentInsertPoint.totalSegments);
          break;

        default:
          "invalidUoM".ShouldBe("Imperial or Metric UnitOfMeasure");
          break;
      }
    }


  }
}
