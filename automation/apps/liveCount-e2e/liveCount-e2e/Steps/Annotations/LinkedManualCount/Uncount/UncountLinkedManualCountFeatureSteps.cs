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
  internal class UncountLinkedManualCountFeatureSteps
  {
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    //Annotation Properties Data - Imperial / Metric
    private Imperial uncountUnlinkedManualPoint = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedManualCount/Uncount/ImperialMetric.json"))[0];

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
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(uncountUnlinkedManualPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
    }
  }
}
