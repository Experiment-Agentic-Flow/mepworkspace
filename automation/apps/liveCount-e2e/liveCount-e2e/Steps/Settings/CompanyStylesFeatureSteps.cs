using liveCount_e2e.Helper;
using MEP.automation.core.Helpers;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using MEP.automation.graphicalTakeoff.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;
using MEP.automation.graphicalTakeoff.TestData;
using liveCount_e2e.Pages.Header;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using liveCount_e2e.TestData.CommonAnnotationData;

namespace liveCount_e2e.Steps.Settings
{
  [Binding]
  public class CompanyStylesFeatureSteps
  {
    #region Common Annotation Data

    private static CommonAnnotationData _editStyleData;
    private CustomStyleProperties customStyleProperties = JsonConvert.DeserializeObject<List<CustomStyleProperties>>(File.ReadAllText(@"TestData/CustomStyleProperties.json"))[0];
    private static List<CommonAnnotationData> common = JsonConvert.DeserializeObject<List<CommonAnnotationData>>(File.ReadAllText(@"TestData/CommonAnnotationData/CommonAnnotationData.json"));

    #endregion Common Annotation Data

    #region Private Variables

    private ArrowHelper _arrowHelper;
    private LC_AssertHelper _assertHelper;
    private CanvasSetupHelper _canvasSetupHelper;
    private CanvasLeftHandNavigationToolbarPage _canvasLeftHandNavigationToolbarPage;
    private CanvasAnnotationHelper _canvasAnnotationHelper;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private SettingsStylesPage _settingsStylesPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public CompanyStylesFeatureSteps
     (
     LC_AssertHelper assertHelper,
     ArrowHelper arrowHelper,
     CanvasSetupHelper canvasSetupHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasAnnotationHelper canvasAnnotationHelper,
     GraphicalTakeoffAnnotationDrawHelper graphicalTakeoffAnnotationDrawHelper,
     HeaderPage headerPage,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStylesPage settingsStylesPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper
     )
    {
      _arrowHelper = arrowHelper;
      _assertHelper = assertHelper;
      _canvasSetupHelper = canvasSetupHelper;
      _canvasLeftHandNavigationToolbarPage = canvasLeftHandNavigationToolbarPage;
      _canvasAnnotationHelper = canvasAnnotationHelper;
      _graphicalTakeoffAnnotationDrawHelper = graphicalTakeoffAnnotationDrawHelper;
      _headerPage = headerPage;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStylesPage = settingsStylesPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
      InitializeData();
    }

    private void InitializeData()
    {
      _editStyleData = common[22];
    }

    #endregion Constructor

    #region Scenario: Create, edit, imports and delete edit company style for a new job

    [When(@"the estimator creates a new company style")]
    public void WhenTheEstimatorCreatesANewCompanyStyle()
    {
      CreateJobWithCustomCompanyStyle();
      Assert.Equal(customStyleProperties.styleName, _settingsStylesPage.ReturnTextFirstRowInStylesList());
    }

    [When(@"the estimator edit the company style, imports a company style into the job styles and draw an arrow")]
    public void WhenTheEstimatorEditTheCompanyStyleImportsACompanyStyleIntoTheJobStylesAndDrawAnArrow()
    {
      PointCoords[] selectArrowCoords = { new(85, 200) };

      _settingsStyleHelper.EditCompanySettingStyle();
      _settingsStyleHelper.ImportCompanyStyleToJobStyles();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _graphicalTakeoffAnnotationDrawHelper.SelectEditStyleByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _arrowHelper.DrawBasicArrowAnnotation();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
    }

    [Then(@"the estimator deletes the edit company style and job style")]
    public void ThenTheEstimatorDeletesTheEditCompanyStyleAndJobStyle()
    {
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _settingsStyleHelper.DeleteEditJobAndCompanyStyle();
    }

    [Then(@"the estimator validates the annotation properties edited from settings style")]
    public void ThenTheEstimatorValidatesTheAnnotationPropertiesEditedFromSettingsStyle()
    {
      _assertHelper.CanvasStylePropertiesAssertHelper(_editStyleData);
    }

    #endregion Scenario: Create, edit, imports and delete edit company style for a new job

    #region Scenario: Create and delete duplicate Company Style

    [When(@"the estimator duplicates a company style")]
    public void WhenTheEstimatorDuplicatesACompanyStyle()
    {
      CreateJobWithCustomCompanyStyle();
      _settingsStyleHelper.DuplicateStyle();
    }

    [Then(@"the estimator deletes the duplicated company style")]
    public void ThenTheEstimatorDeletesTheDuplicatedCompanyStyle()
    {
      _settingsStyleHelper.DeleteDuplicatedStyle();
    }

    [Then(@"the estimator validates the duplicated style")]
    public void ThenTheEstimatorValidatesTheDuplicatedStyle()
    {
      _settingsStylesPage.ClearStylesListSearchField();
      _waitHelper.PowerNap("large");
      _settingsStylesPage.SendKeysStylesListSearchField(customStyleProperties.duplicateCompanyStyleName);
      _waitHelper.PowerNap("large");
      Assert.Equal(customStyleProperties.duplicateCompanyStyleName, _settingsStylesPage.ReturnTextFirstRowInStylesList());
    }

    private void CreateJobWithCustomCompanyStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _settingsStyleHelper.CreateNewStyleWithParameters();
    }

    #endregion Scenario: Create and delete duplicate Company Style
  }
}
