using liveCount_e2e.Helper;
using liveCount_e2e.Pages.LeftHandNavigationPanel;
using MEP.automation.core.Helpers;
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
  [Binding]
  public class CompanyStylesFeatureSteps
  {
    private CanvasSetupHelper _canvasSetupHelper;
    private LeftHandNavigationPanelPage _leftHandNavigationPanelPage;
    private SettingsStyleHelper _settingsStyleHelper;
    private SettingsStylesPage _settingsStylesPage;
    private WaitHelper _waitHelper;

    //Data
    private CustomStyleProperties customStyleProperties = JsonConvert.DeserializeObject<List<CustomStyleProperties>>(File.ReadAllText(@"TestData/CustomStyleProperties.json"))[0];

    public CompanyStylesFeatureSteps
     (
     CanvasSetupHelper canvasSetupHelper,
     LeftHandNavigationPanelPage leftHandNavigationPanelPage,
     SettingsStylesPage settingsStylesPage,
     SettingsStyleHelper settingsStyleHelper,
     WaitHelper waitHelper
     )
    {
      _canvasSetupHelper = canvasSetupHelper;
      _leftHandNavigationPanelPage = leftHandNavigationPanelPage;
      _settingsStylesPage = settingsStylesPage;
      _settingsStyleHelper = settingsStyleHelper;
      _waitHelper = waitHelper;
    }

    [Then(@"the estimator deletes the custom company style")]
    public void ThenTheEstimatorDeletesTheCustomCompanyStyle()
    {
      _settingsStyleHelper.DeleteCustomStyleIfOneExists();
    }

    [Then(@"the estimator validates the created company style")]
    public void ThenTheEstimatorValidatesTheCreatedCompanyStyle()
    {
      _settingsStylesPage.ReturnTextFirstRowInStylesList();
      Assert.Equal(customStyleProperties.styleName, _settingsStylesPage.ReturnTextFirstRowInStylesList());
    }

    [When(@"the estimator creates a new company style")]
    public void WhenTheEstimatorCreatesANewCompanyStyle()
    {
      _canvasSetupHelper.CreateJobUploadDrawing("SinglePage");
      _leftHandNavigationPanelPage.ClickSettingsLink();
      _waitHelper.WaitUntilUrlContains("settings");
      _settingsStyleHelper.CreateNewStyleWithParameters();
    }
  }
}
