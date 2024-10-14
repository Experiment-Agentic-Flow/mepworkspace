using hcui_e2e.Helpers.Common;
using MEP.automation.assemblyLibrary.Helpers.Assemblies;
using MEP.automation.assemblyLibrary.Pages.UserSettings;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Sdk;

namespace hcui_e2e.Steps.ProLicenseSteps.LoginSteps
{
  [Binding]
  public class ProLoginSteps
  {
    private WebDriverManager _webDriverManager;
    private UserSettingsPage _userSettingsPage;
    private AssembliesHelper _assembliesHelper;
    private CommonHelper _commonHelper;
    private WaitHelper _waitHelper;

    public ProLoginSteps(WebDriverManager webDriverManager, UserSettingsPage userSettingsPage, AssembliesHelper assembliesHelper, CommonHelper commonHelper)
    {
      _webDriverManager = webDriverManager;
      _userSettingsPage = userSettingsPage;
      _assembliesHelper = assembliesHelper;
      _commonHelper = commonHelper;
      _waitHelper = new WaitHelper(_webDriverManager);
    }

    [Then(@"the estimator is presented with the assemblies page")]
    public void ThenTheEstimatorIsPresentedWithTheAssembliesPage()
    {
      _waitHelper.WaitUntilUrlContains("all-estimates");
      _commonHelper.SelectMenuFromMyContent("Assembly Library");
      _waitHelper.WaitUntilUrlContains("assemblies");

      string URL = _assembliesHelper.GetUrl();
      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies");
    }

    [Given(@"the assemblies page has loaded")]
    public void GivenTheAssembliesPageHasLoaded()
    {
      _waitHelper.WaitUntilUrlContains("all-estimates");
      _commonHelper.SelectMenuFromMyContent("Assembly Library");
      _waitHelper.WaitUntilUrlContains("assemblies");
    }

    [When(@"then pro estimator cancels the signout process")]
    public void WhenThenProEstimatorCancelsTheSignoutProcess()
    {
      _waitHelper.PowerNap("large");
      _userSettingsPage.ClickCancelSignOutButton();
      _waitHelper.PowerNap("large");
    }


    [Then(@"the estimator remains on assemblies page")]
    public void ThenTheEstimatorRemainsOnAssembliesPage()
    {
      _commonHelper.SelectMenuFromMyContent("Assembly Library");
      string URL = _assembliesHelper.GetUrl();
      Assert.Equal(URL, ConfigurationHelper.EnvironmentConfiguration.BaseUrl + "/assemblies");
    }
  }
}
