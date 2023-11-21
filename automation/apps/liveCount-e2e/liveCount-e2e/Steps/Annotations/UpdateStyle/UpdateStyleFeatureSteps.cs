using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Annotations.UpdateStyle
{
  [Binding]
  internal class UpdateStyleFeatureSteps
  {
    #region Private Variables

    private static List<CanvasCoordinates> coordinates = JsonConvert.DeserializeObject<List<CanvasCoordinates>>(File.ReadAllText(@"TestData/CanvasCoordinates.json"));
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStylesPage _settingsStylesPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Data

    private CustomStyleProperties customStyleProperties = JsonConvert.DeserializeObject<List<CustomStyleProperties>>(File.ReadAllText(@"TestData/CustomStyleProperties.json"))[0];
    private CanvasCoordinates xy200CanvasCoordinates = coordinates[2];
    private CanvasCoordinates xy85CanvasCoordinates = coordinates[0];

    #endregion Data

    #region Constructor

    public UpdateStyleFeatureSteps
     (
      CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStylesPage settingsStylesPage,
     WaitHelper waitHelper
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStylesPage = settingsStylesPage;

      _waitHelper = waitHelper;
    }

    #endregion Constructor

    [Then(@"the estimator validates the created job style")]
    public void ThenTheEstimatorValidatesTheCreatedJobStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _settingsStylesPage.ClickSettingsStyleTab();
      _settingsStylesPage.ClickJobStylesLink();
      _waitHelper.PowerNap("large");
      Assert.Equal(customStyleProperties.styleName, _settingsStylesPage.ReturnTextStyleName(0));
      Assert.Equal(customStyleProperties.pointSize, _settingsStylesPage.ReturnTextPointSize(0));
      Assert.Equal(customStyleProperties.strokeWidth, _settingsStylesPage.ReturnTextStrokeWidth(0));
      Assert.Equal(customStyleProperties.linePattern, _settingsStylesPage.ReturnTextLineStyle(0));
      Assert.Equal("20", _settingsStylesPage.ReturnStyleHighlighterWidth(0));
    }

    [When(@"the estimator creates a new style from the canvas")]
    public void WhenTheEstimatorCreatesANewStyleFromTheCanvas()
    {
      int[] xyCoords = {
        xy85CanvasCoordinates.xCoord, xy85CanvasCoordinates.yCoord,
        xy200CanvasCoordinates.xCoord, xy200CanvasCoordinates.yCoord
      };
      int[] xyCoords1 = { 85, 88 };
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotation("UnlinkedLength", "Click", xyCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsLeftClick(xyCoords1);
      _waitHelper.PowerNap("medium");
      _graphicalTakeoffAnnotationSidePanelHelper.CreateNewJobStyleFromCanvas
        (customStyleProperties.styleName,
        customStyleProperties.pointSize,
        customStyleProperties.linePattern,
        customStyleProperties.strokeWidth
        );
      _waitHelper.PowerNap("large");
    }
  }
}
