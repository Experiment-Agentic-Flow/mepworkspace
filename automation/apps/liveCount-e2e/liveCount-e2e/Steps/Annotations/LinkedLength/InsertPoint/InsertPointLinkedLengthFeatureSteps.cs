using liveCount_e2e.TestData.LinkedLength.InsertPoint;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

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
          Assert.Equal(imperialLinked3SegmentInsertPoint.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLinked3SegmentInsertPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLinked3SegmentInsertPoint.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricLinked3SegmentInsertPoint.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLinked3SegmentInsertPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLinked3SegmentInsertPoint.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }


  }
}
