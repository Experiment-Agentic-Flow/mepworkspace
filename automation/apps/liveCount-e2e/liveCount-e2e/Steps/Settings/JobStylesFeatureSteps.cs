using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Header;
using liveCount_e2e.TestData.CommonAnnotationData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using MEP.automation.graphicalTakeoff.Helper;
using MEP.automation.graphicalTakeoff.Pages;
using MEP.automation.graphicalTakeoff.TestData;
using MEP.automation.settings.Helper;
using MEP.automation.settings.Pages;
using MEP.automation.settings.TestData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e.Steps.Settings
{
  internal class JobStylesFeatureSteps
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
    private CompanyStylesFeatureSteps _companyStylesFeatureSteps;
    private GraphicalTakeoffAnnotationDrawHelper _graphicalTakeoffAnnotationDrawHelper;
    private HeaderPage _headerPage;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private SettingsStylesPage _settingsStylesPage;
    private WaitHelper _waitHelper;

    #endregion Private Variables

    #region Constructor

    public JobStylesFeatureSteps
     (
     LC_AssertHelper assertHelper,
     ArrowHelper arrowHelper,
     CanvasSetupHelper canvasSetupHelper,
     CanvasLeftHandNavigationToolbarPage canvasLeftHandNavigationToolbarPage,
     CanvasAnnotationHelper canvasAnnotationHelper,
     CompanyStylesFeatureSteps companyStylesFeatureSteps,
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
      _companyStylesFeatureSteps = companyStylesFeatureSteps;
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

    [When(@"the estimator creates a new job style")]
    public void WhenTheEstimatorCreatesANewJobStyle()
    {
      _companyStylesFeatureSteps.CreateNewJobWithCustomStyle();
      Assert.Equal(customStyleProperties.styleName, _settingsStylesPage.ReturnTextFirstRowInStylesList());
    }

    [When(@"the estimator edit the job styles and draw an arrow")]
    public void WhenTheEstimatorEditTheJobStylesAndDrawAnArrow()
    {
      PointCoords[] selectArrowCoords = { new(85, 200) };

      _settingsStyleHelper.EditSettingStyles();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _graphicalTakeoffAnnotationDrawHelper.SelectEditStyleByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _arrowHelper.DrawBasicArrowAnnotation();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
    }


    [When(@"the estimator edit the company style, imports a company style into the job styles and draw an arrow")]
    public void WhenTheEstimatorEditTheCompanyStyleImportsACompanyStyleIntoTheJobStylesAndDrawAnArrow()
    {
      PointCoords[] selectArrowCoords = { new(85, 200) };

      _settingsStyleHelper.EditSettingStyles();
      _settingsStyleHelper.ImportCompanyStyleToJobStyles();
      _headerPage.ClickGoBackLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff", Times.MINUTE);
      _graphicalTakeoffAnnotationDrawHelper.SelectEditStyleByNameFromDropdown();
      _canvasLeftHandNavigationToolbarPage.ClickActualSizeButton();
      _arrowHelper.DrawBasicArrowAnnotation();
      _canvasAnnotationHelper.MoveMouseToXYCoordsFromTopLeftClick(selectArrowCoords);
    }

    #endregion Scenario: Create, edit, imports and delete edit company style for a new job
  }
}

