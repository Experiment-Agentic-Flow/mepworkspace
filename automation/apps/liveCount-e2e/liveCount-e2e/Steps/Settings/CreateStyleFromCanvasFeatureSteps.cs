using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using MEP.automation.settings.Helper;
using liveCount_e2e.Pages.Header;

namespace liveCount_e2e.Steps.Settings
{
  [Binding]
  public class CreateStyleFromCanvasFeatureSteps
  {
    #region Private Variables

    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private GraphicalTakeoffAnnotationSidePanelHelper _graphicalTakeoffAnnotationSidePanelHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private SettingsStylesPage _settingsStylesPage;
    private WaitHelper _waitHelper;
    private GraphicalTakeoffAnnotationSidePanelPage _graphicalTakeoffAnnotationSidePanelPage;

    #endregion Private Variables

    #region Constructor

    public CreateStyleFromCanvasFeatureSteps
     (
     CanvasAnnotationHelper canvasAnnotationHelper,
     CanvasSetupHelper canvasSetupHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     GraphicalTakeoffAnnotationSidePanelHelper graphicalTakeoffAnnotationSidePanelHelper,
     HeaderPage headerPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStylesPage settingsStylesPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper,
     GraphicalTakeoffAnnotationSidePanelPage graphicalTakeoffAnnotationSidePanelPage
     )
    {
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _graphicalTakeoffAnnotationSidePanelHelper = graphicalTakeoffAnnotationSidePanelHelper;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStylesPage = settingsStylesPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
      _graphicalTakeoffAnnotationSidePanelPage = graphicalTakeoffAnnotationSidePanelPage;
    }

    #endregion Constructor

    [Then(@"the estimator deletes the created job style")]
    public void ThenTheEstimatorDeletesTheCreatedJobStyle()
    {
      _settingsStylesPage.ClickCancelButtonCreateStyle();
      _settingsStyleHelper.DeleteCanvasStyleByName("_CanvasStyle");
      _headerPage.ClickGoBackLink();
    }

    [Then(@"the estimator validates the created job style")]
    public void ThenTheEstimatorValidatesTheCreatedJobStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _settingsStylesPage.ClickSettingsStyleTab();
      _settingsStylesPage.ClickJobStylesLink();
      //_settingsStylesPage.SendKeysStyleNameField("_CanvasStyle");
      _settingsStylesPage.ClickFirstRowInStylesList();
      _settingsStylesPage.ClickEditStyleButton();
      _settingsStyleHelper.ValidatePropertiesOnEditExistingStyleModal();
    }

    [When(@"the estimator creates a new style from the canvas")]
    public void WhenTheEstimatorCreatesANewStyleFromTheCanvas()
    {
      PointCoords[] lengthDrawCoords = { new(85, 85), new(200, 85) };
      PointCoords[] selectCoords = { new(85, 85) };

      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _graphicalTakeoffAnnotationDrawHelper.DrawAnyBasicAnnotationPoints("UnlinkedLength", lengthDrawCoords);
      _graphicalTakeoffAnnotationDrawHelper.EndRunViaEnterKey();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftDoubleLeftClick(selectCoords);
      _graphicalTakeoffAnnotationSidePanelPage.WaitUntilSidePanelIsOpen();
      _graphicalTakeoffAnnotationSidePanelHelper.UpdateLengthStyleAnnotationProperties();
      _graphicalTakeoffAnnotationSidePanelPage.ClickStyleHeaderText();
      _graphicalTakeoffAnnotationSidePanelHelper.CreateNewJobStyleFromCanvas();
    }
  }
}
