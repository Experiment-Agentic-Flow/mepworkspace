using liveCount_e2e.TestData.LinkedLength.BasicDraw;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.IO;
using System.Collections.Generic;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.TestData.UnlinkedManualCount.Uncount
{
  [Binding]
  internal class UncountUnlinkedManualCountFeatureSteps
  {
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    //Annotation Properties Data - Imperial / Metric
    private Imperial uncountUnlinkedManualPoint = JsonConvert.DeserializeObject<List<Imperial>>(File.ReadAllText(@"TestData/UnlinkedManualCount/Uncount/ImperialMetric.json"))[0];

    public UncountUnlinkedManualCountFeatureSteps
    (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
    )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    [Then(@"the estimator validates the unlinked manual count point group with uncounted point via the Annotation Properties Side Panel")]
    public void ThenTheEstimatorValidatesTheUnlinkedManualCountPointGroupWithUncountedPointViaTheAnnotationPropertiesSidePanel()
    {
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(uncountUnlinkedManualPoint.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
      _graphicalTakeoffAnnotationSidePanelPage.WaitForIncludeInCheckBoxToBeVisible();
      Assert.False(_graphicalTakeoffAnnotationSidePanelPage.ReturnIsSelectedIncludeInCheckbox());
    }
  }
}
