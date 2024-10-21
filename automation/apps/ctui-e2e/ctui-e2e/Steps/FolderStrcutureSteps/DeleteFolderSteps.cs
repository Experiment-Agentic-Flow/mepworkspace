//using MEP.automation.assemblyLibrary.Helpers.Assemblies;
//using MEP.automation.core;
//using TechTalk.SpecFlow;

//namespace ctui_e2e.Steps.FolderStrcutureSteps
//{
//  [Binding]
//  public class DeleteFolderSteps
//  {
//    private WebDriverManager _webDriverManager;
//    private AssembliesHelper _assembliesHelper;

//    public DeleteFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper)
//    {
//      _webDriverManager = webDriverManager;
//      _assembliesHelper = assembliesHelper;
//    }

//    [Given(@"the estimator selects folder")]
//    public void GivenTheEstimatorSelectsFolder()
//    {
//      _assembliesHelper.SelectFolder(0);
//    }

//    [When(@"the estimator deletes folder")]
//    public void WhenTheEstimatorDeletesFolder()
//    {
//      _assembliesHelper.DeleteFolder();
//    }

//    [When(@"the estimator cancel deleting folder")]
//    public void WhenTheEstimatorCancelDeletingFolder()
//    {
//      _assembliesHelper.CancelDeletingFolder();
//    }
//  }
//}
