using ecui_e2e.Helper.Common;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core;
using MEP.automation.core.Helpers;


namespace ecui_e2e.Helper.Projects
{
  public class ProjectsHelper 
  {
    private SpinnerContainerPage _spinnerContainerPage;
    private ActionsHelper _actionsHelper;
    private SnackbarPage _snackbarPage;
    private CostLibraryItemTabsPage _memoImageTab;
    private RandomGeneratorHelper _randomGeneratorHelper;
    private WebDriverManager _webDriverManager;

    public ProjectsHelper(SpinnerContainerPage spinnerContainerPage,
      ActionsHelper actionsHelper, SnackbarPage snackbarPage,
     CostLibraryItemTabsPage memoImageTab,
      RandomGeneratorHelper randomGeneratorHelper, WebDriverManager webDriverManager)
    {
      _spinnerContainerPage = spinnerContainerPage;
      _actionsHelper = actionsHelper;
      _snackbarPage = snackbarPage;
      _memoImageTab = memoImageTab;
      _randomGeneratorHelper = randomGeneratorHelper;
      _webDriverManager = webDriverManager;
    }

    public void AddProjectImage(string filePath)
    {
      _memoImageTab.AddImage(filePath);
      _snackbarPage.WaitForSnackbarToBeVisible();
      _snackbarPage.WaitForSnackbarToBeInvisible();
    }
    public string GetUrl() => _webDriverManager.WebDriver.Url;

  }
}
