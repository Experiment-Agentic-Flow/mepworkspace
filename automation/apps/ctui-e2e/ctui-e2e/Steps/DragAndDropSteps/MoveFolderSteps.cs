using ctui_e2e.Helpers;
using ctui_e2e.Helpers.Assemblies;
using ctui_e2e.Pages.Assemblies;
using ctui_e2e.TestData.AssembliesData;
using MEP.automation.core;
using TechTalk.SpecFlow;

namespace ctui_e2e.Steps.DragAndDropSteps
{
  [Binding]
  public class MoveFolderSteps
  {
    private WebDriverManager _webDriverManager;
    private AssembliesHelper _assembliesHelper;
    private AssembliesPage _assembliesPage;
    private AssertHelper _assertHelper;
    private AssembliesData _assembliesDataNames;

    public MoveFolderSteps(WebDriverManager webDriverManager, AssembliesHelper assembliesHelper, AssembliesPage assembliesPage, AssertHelper assertHelper, AssembliesData assembliesDataNames)
    {
      _webDriverManager = webDriverManager;
      _assembliesHelper = assembliesHelper;
      _assembliesPage = assembliesPage;
      _assertHelper = assertHelper;
      _assembliesDataNames = assembliesDataNames;
    }

    [When(@"the estimator moves a folder into another folder")]
    public void WhenTheEstimatorMovesAFolderIntoAnotherFolder()
    {
      _assembliesHelper.MoveFolderIntoAnotherFolder();
    }

    [Then(@"the folder is present as a subfolder in the parent folder")]
    public void ThenTheFolderIsPresentAsASubfolderInTheParentFolder()
    {
      _assertHelper.AssertHelper_MovedFolderPresent(_assembliesDataNames.folderUniqueName, 1);
    }
  }
}
