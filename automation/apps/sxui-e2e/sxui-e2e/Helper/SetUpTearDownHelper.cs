using MEP.automation.core;
using MEP.automation.project.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Helper;

public class SetUpTearDownHelper
{
  private BomHelper _bomHelper;
  private ProjectDetailsPage _projectDetailsPage;
  private ProjectHelper _projectHelper;
  private QuoteHelper _quoteHelper;
  private ScenarioContext _scenarioContext;
  private WebDriverManager _webDriverManager;

  public SetUpTearDownHelper(ProjectHelper projectHelper, BomHelper bomHelper, QuoteHelper quoteHelper, ScenarioContext scenarioContext,
          ProjectDetailsPage projectDetailPage, WebDriverManager webDriverManager)
  {
    _projectHelper = projectHelper;
    _bomHelper = bomHelper;
    _quoteHelper = quoteHelper;
    _scenarioContext = scenarioContext;
    _projectDetailsPage = projectDetailPage;
    _webDriverManager = webDriverManager;
  }

  public void DeleteBomDeleteAllProjects()
  {
    _bomHelper.DeleteBomByDeleteAllBomItems();
    _projectHelper.DeleteAllProjects();
  }

  public void DeleteQuoteBomProjects()
  {
    _quoteHelper.DeleteQuote();
    _webDriverManager.WebDriver.Navigate().Refresh();
    _bomHelper.SelectAllItemsInBOM();
    DeleteBomDeleteAllProjects();
  }

  public void DeleteQuoteBomProjectsFromProjectDetails()
  {
    _projectDetailsPage.ClickQuoteId();
    _quoteHelper.DeleteQuote();
    _projectDetailsPage.ClickBomName();
    _bomHelper.SelectAllItemsInBOM();
    DeleteBomDeleteAllProjects();
  }

  public void SetupProjectAndBOM(BOMCreation bOMCreation, ProjectFields projectFields)
  {
    _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, projectFields);
    _bomHelper.CreateBOM(bOMCreation);
  }

  public void SetupProjectBOMAndValidation(BOMCreation bOMCreation, ProjectFields projectFields)
  {
    _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, projectFields);
    _bomHelper.CreateBOM(bOMCreation);
    _bomHelper.SelectAllItemsInBOM();
  }
}
