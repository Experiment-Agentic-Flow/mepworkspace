using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.IO;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;


namespace liveCount_e2e.Steps.Annotations.LinkedManualCount.Uncount
{
  [Binding]
  class UncountLinkedManualCountFeatureSteps
  {
    //Annotation Properties Data - Imperial / Metric
    Imperial uncountUnlinkedManualPoint = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedManualCount/Uncount/ImperialMetric.json"))[0];

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    public UncountLinkedManualCountFeatureSteps
    (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
    )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the linked manual count point group with uncounted point via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheLinkedManualCountPointGroupWithUncountedPointViaTheAnnotationPropertiesSidePanel()
    {
      Assert.Equal(uncountUnlinkedManualPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
    }
  }
}
