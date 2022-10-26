using liveCount_e2e.TestData.LinkedLength.AddToRun;
using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedLength.AddToRun
{
  [Binding]
  class AddToRunLinkedLengthFeatureSteps
  {
    //Annotation Properties Data - Imperial
    Imperial imperialCommonTestValues = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[0];
    Imperial imperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[1];
    AddToRunImperial imperialLinked3SegmentAddToRun = JsonConvert.DeserializeObject<List<AddToRunImperial>>(File.ReadAllText(@"TestData/LinkedLength/AddToRun/Imperial.json"))[0];

    //Annotation Properties Data - Metric
    Metric metricCommonTestValues = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[0];
    Metric metricDefaultLayerStyle = JsonConvert.DeserializeObject<List<Metric>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Metric.json"))[1];
    AddToRunMetric metricLinked3SegmentAddToRun = JsonConvert.DeserializeObject<List<AddToRunMetric>>(File.ReadAllText(@"TestData/LinkedLength/AddToRun/Metric.json"))[0];

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;
 
    public AddToRunLinkedLengthFeatureSteps
      (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
      )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the Annotation Properties Side Panel for (.*) linked length increased by add to run")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForLinkedLengthIncreasedByAddToRun(string unitOfMeasure)
    {
      switch (unitOfMeasure)
      {
        case "Imperial (feet, inches)":
          Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(imperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(imperialCommonTestValues.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(imperialCommonTestValues.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(imperialLinked3SegmentAddToRun.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(imperialLinked3SegmentAddToRun.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(imperialLinked3SegmentAddToRun.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        case "Metric (centimeters, meters)":
          Assert.Equal(metricDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
          Assert.Equal(metricDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
          Assert.Equal(metricCommonTestValues.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
          Assert.Equal(metricCommonTestValues.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
          Assert.Equal(metricCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
          Assert.Equal(metricLinked3SegmentAddToRun.totalLength, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalLength());
          Assert.Equal(metricLinked3SegmentAddToRun.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalCount());
          Assert.Equal(metricLinked3SegmentAddToRun.totalSegments, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalSegments());
          break;

        default:
          Assert.Equal("invalidUoM", "Imperial or Metric UnitOfMeasure");
          break;
      }
    }
  }
}
