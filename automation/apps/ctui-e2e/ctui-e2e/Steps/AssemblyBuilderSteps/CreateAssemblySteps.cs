using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Helpers.AssemblyBuilder;
using ctui_e2e.Pages.Assemblies;
using MEP.automation.core;
using System;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.AssemblyBuilderSteps
{
  [Binding]
  public class CreateAssemblySteps
  {
    private WebDriverManager _webDriverManager;
    private AssemblyBuilderHelper _assembllyBuilderHelper;
    private AssembliesHelper _assembliesHelper;
    public string itemName = "Pipe Sleeve Positioner For 5/16\" Wall Pipe";
    public string assemblyName = "AssemblyNameBDD" + "_" + DateTime.Now.ToString("yyyyMMddHHmm");
    public CreateAssemblySteps(WebDriverManager webDriverManager, AssemblyBuilderHelper assembllyBuilderHelper, AssembliesHelper assembliesHelper)
    {
      _webDriverManager = webDriverManager;
      _assembllyBuilderHelper = assembllyBuilderHelper;
      _assembliesHelper = assembliesHelper;
    }

    [Given(@"the estimator clicks on create assembly button")]
    public void GivenTheEstimatorClicksOnCreateAssemblyButton()
    {
      _assembliesHelper.AddAssembly(0);
    }

    [Given(@"the estimator adds an item")]
    public void GivenTheEstimatorAddsAnItem()
    {
      _assembllyBuilderHelper.AddItem(itemName);
    }

    [Given(@"the estimator enters a name for the assembly")]
    public void GivenTheEstimatorEntersANameForTheAssembly()
    {
      _assembllyBuilderHelper.AddAssemblyName(assemblyName);
    }

    [When(@"the estimator clicks on save button")]
    public void WhenTheEstimatorClicksOnSaveButton()
    {
      _assembllyBuilderHelper.SaveAssembly();
    }

    [When(@"the estimator clicks on close button")]
    public void WhenTheEstimatorClicksOnCloseButton()
    {
      _assembllyBuilderHelper.CloseAssembly();
    }

    [Then(@"the assembly is saved successfully")]
    public void ThenTheAssemblyIsSavedSuccessfully()
    {
      _assembllyBuilderHelper.AssemblyIspresent(assemblyName);
      _assembliesHelper.DeleteFolder();
    }
  }
}
