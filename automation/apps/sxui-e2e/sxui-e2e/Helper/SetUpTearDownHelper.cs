using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.core.Values;
using MEP.automation.project.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Helper;

public class SetUpTearDownHelper
{
  private BOMDetailPage _bomDetailPage;
  private BomHelper _bomHelper;
  private OrderHelper _orderHelper;
  private ProjectDetailsPage _projectDetailsPage;
  private ProjectHelper _projectHelper;
  private QuoteHelper _quoteHelper;
  private ScenarioContext _scenarioContext;
  private Spinners _spinner;
  private WaitHelper _waitHelper;
  private WebDriverManager _webDriverManager;

  public SetUpTearDownHelper(BOMDetailPage bomDetailPage, BomHelper bomHelper, OrderHelper orderHelper, QuoteHelper quoteHelper,
          ProjectDetailsPage projectDetailPage, ProjectHelper projectHelper, ScenarioContext scenarioContext,
          Spinners spinner, WaitHelper waitHelper, WebDriverManager webDriverManager)
  {
    _bomDetailPage = bomDetailPage;
    _bomHelper = bomHelper;
    _orderHelper = orderHelper;
    _quoteHelper = quoteHelper;
    _projectDetailsPage = projectDetailPage;
    _projectHelper = projectHelper;
    _scenarioContext = scenarioContext;
    _spinner = spinner;
    _waitHelper = waitHelper;
    _webDriverManager = webDriverManager;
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

  public void DeleteOrderBOMAndProject()
  {
    _orderHelper.DeleteOrder();
    _waitHelper.PowerNap("small");
    _webDriverManager.WebDriver.Navigate().Refresh();
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
    _bomDetailPage.ClickBreadcrumbProjectName();
    _projectDetailsPage.ClickShowAllBomsButton();
    _spinner.WaitForBigBlueSpinnerToBeInvisible();
    _bomHelper.DeleteBomFromBomList();
    _projectHelper.NavigateToProjects();
    _projectHelper.DeleteProject(_scenarioContext.ScenarioInfo.Title);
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
