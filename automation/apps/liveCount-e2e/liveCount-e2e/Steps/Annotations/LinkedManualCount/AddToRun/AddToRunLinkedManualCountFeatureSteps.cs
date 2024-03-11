using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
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
    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData defaultStyleLayer = common[15];
    private CommonAnnotationData linked = common[13];
    private CommonAnnotationData type = common[4];
    private CommonAnnotationData user = common[0];

    #endregion Common Annotation Data

    #region Manual Count Data

    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));
    private ManualCountData addToRunCount = data[0];

    #endregion Manual Count Data

    #region Private Variables

    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Constructor

    public AddToRunLinkedManualCountFeatureSteps
    (
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
    )
    {
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the Annotation Properties Side Panel for linked manual count increased by add to run")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForLinkedManualCountIncreasedByAddToRun()
    {
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(linked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(addToRunCount.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }
  }
}
