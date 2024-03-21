using MEP.automation.core;
using MEP.automation.project.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Helper;

public class SetUpTearDownHelper
{
  private BOMDetailPage _bomDetailPage;
  private BomHelper _bomHelper;
  private ProjectDetailsPage _projectDetailsPage;
  private ProjectHelper _projectHelper;
  private QuoteHelper _quoteHelper;
  private ScenarioContext _scenarioContext;
  private WebDriverManager _webDriverManager;

  public SetUpTearDownHelper(ProjectHelper projectHelper, BomHelper bomHelper, QuoteHelper quoteHelper, ScenarioContext scenarioContext,
          ProjectDetailsPage projectDetailPage, WebDriverManager webDriverManager, BOMDetailPage bomDetailPage)
  {
    _projectHelper = projectHelper;
    _bomHelper = bomHelper;
    _quoteHelper = quoteHelper;
    _scenarioContext = scenarioContext;
    _projectDetailsPage = projectDetailPage;
    _webDriverManager = webDriverManager;
    _bomDetailPage = bomDetailPage;
  }

  public void DeleteBomDeleteAllProjects()
  {
    _bomHelper.DeleteBomByDeleteAllBomItems();
    _projectHelper.DeleteAllProjects();
  }

  public void DeleteBomDeleteCopiedBomDeleteAllProjects()
  {
    _bomHelper.DeleteBomByDeleteAllBomItems();
    _bomHelper.DeleteBomFromBomList();
    _projectHelper.DeleteAllProjects();
  }

  public void DeleteQuoteBomProjects()
  {
    _quoteHelper.DeleteQuote();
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

  public void SetupProjectAndTwoBoms(BOMCreation bOMCreation, BOMCreation bOMSecondCreation, ProjectFields projectFields)
  {
    SetupProjectAndBOM(bOMCreation, projectFields);
    _bomDetailPage.ClickBreadcrumbProjectName();
    _bomHelper.CreateBOM(bOMSecondCreation, false, true);
  }

  public void SetupProjectBOMAndValidation(BOMCreation bOMCreation, ProjectFields projectFields)
  {
    _projectHelper.CreateProject(_scenarioContext.ScenarioInfo.Title, projectFields);
    _bomHelper.CreateBOM(bOMCreation);
    _bomHelper.SelectAllItemsInBOM();
  }
}
