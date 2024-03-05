using liveCount_e2e.TestData.CommonAnnotationData;
using liveCount_e2e.TestData.ManualCountData;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UnlinkedManualCount.AddToRun
{
  [Binding]
  internal class AddToRunUnlinkedManualCountFeatureSteps
  {
    #region Canvas Coordinates

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasCoordinates xy150CanvasCoordinates = coordinates[5];
    private CanvasCoordinates xy300CanvasCoordinates = coordinates[4];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Canvas Coordinates

    #region Common Annotation Data

    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));
    private CommonAnnotationData defaultStyleLayer = common[15];
    private CommonAnnotationData type = common[4];
    private CommonAnnotationData unlinked = common[14];
    private CommonAnnotationData user = common[0];

    #endregion Common Annotation Data

    #region Manual Count Data

    private static List<ManualCountData> data = JsonConvert.DeserializeObject<List<ManualCountData>>(File.ReadAllText(@"TestData/ManualCountData/ManualCountData.json"));
    private ManualCountData addToRunCount = data[0];

    #endregion Manual Count Data

    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationPage _graphicalTakeoffAnnotationPage;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Constructor

    public AddToRunUnlinkedManualCountFeatureSteps
    (
      CanvasAnnotationHelper canvasAnnotationHelper,
      GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
      GraphicalTakeoffAnnotationPage graphicalTakeoffAnnotationPage,
      GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
    )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationPage = graphicalTakeoffAnnotationPage;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator validates the Annotation Properties Side Panel for unlinked manual count increased by add to run")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesSidePanelForUnlinkedManualCountIncreasedByAddToRun()
    {
      Assert.Equal(defaultStyleLayer.style, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextStyleDropdown());
      Assert.Equal(defaultStyleLayer.layer, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextLayerDropdown());
      Assert.Equal(type.annotationType, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationType());
      Assert.Equal(unlinked.linkedState, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextAnnotationState());
      Assert.Equal(user.userName, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextUserName());
      _graphicalTakeoffAnnotationSidePanelPage.MoveAnnotationPropertiesSidePanelDown();
      Assert.Equal(addToRunCount.totalCount, _graphicalTakeoffAnnotationSidePanelPage.ReturnTextTotalManualCount());
    }

    [When(@"the estimator cancels the add to run by annotation toolbar count button and selets the annotation")]
    public void WhenTheEstimatorCancelsTheAddToRunByAnnotationToolbarCountButtonAndSeletsTheAnnotation()
    {
      _graphicalTakeoffAnnotationPage.ClickAnnotationIconDrawToolbar("UnlinkedManualCount");
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord,
        xy85CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator draws additional count")]
    public void WhenTheEstimatorDrawsAdditionalCount()
    {
      int[] xyCoords = {
        xy300CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }

    [When(@"the estimator draws additional count and remains in draw operation")]
    public void WhenTheEstimatorDrawsAdditionalCountAndRemainsInDrawOperation()
    {
      int[] xyCoords = {
        xy300CanvasCoordinates.xCoord,
        xy150CanvasCoordinates.yCoord,
      };
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords);
    }
  }
}
