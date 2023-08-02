using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.LinkedManualCount.AddToRun
{
  [Binding]
  internal class AddToRunLinkedManualCountFeatureSteps
  {
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    private Imperial commonLinkedManualCount = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedManualCount/Common/Common.json"))[0];

    //Annotation Properties Data - Imperial / Metric
    private Imperial imperialCommonTestValues = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[0];

    private Imperial imperialDefaultLayerStyle = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/LinkedLength/BasicDraw/Imperial.json"))[1];
    private Imperial manualCount6PointGroup = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedManualCount/AddToRun/ImperialMetric.json"))[0];

    public AddToRunLinkedManualCountFeatureSteps
    (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
    )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the Annotation Properties Side Panel for linked manual count increased by add to run")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForLinkedManualCountIncreasedByAddToRun()
    {
      Assert.Equal(imperialDefaultLayerStyle.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(imperialDefaultLayerStyle.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(commonLinkedManualCount.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(commonLinkedManualCount.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(imperialCommonTestValues.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(manualCount6PointGroup.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }
  }
}
