using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Helper;

public class SetUpTearDownHelper
{
  private BOMDetailPage _bomDetailPage;
  private BomHelper _bomHelper;
  private MyQuotesOrdersPage _myQuotesOrdersPage;
  private OrderHelper _orderHelper;
  private ProjectDetailsPage _projectDetailsPage;
  private ProjectHelper _projectHelper;
  private QuoteHelper _quoteHelper;
  private ScenarioContext _scenarioContext;
  private Spinners _spinners;
  private Toast _toast;
  private WaitHelper _waitHelper;

  public SetUpTearDownHelper(BOMDetailPage bomDetailPage, BomHelper bomHelper, MyQuotesOrdersPage myQuotesOrdersPage, OrderHelper orderHelper, QuoteHelper quoteHelper,
          ProjectDetailsPage projectDetailPage, ProjectHelper projectHelper, ScenarioContext scenarioContext,
          Spinners spinners, Toast toast, WaitHelper waitHelper)
  {
    _bomDetailPage = bomDetailPage;
    _bomHelper = bomHelper;
    _myQuotesOrdersPage = myQuotesOrdersPage;
    _orderHelper = orderHelper;
    _quoteHelper = quoteHelper;
    _projectDetailsPage = projectDetailPage;
    _projectHelper = projectHelper;
    _scenarioContext = scenarioContext;
    _spinners = spinners;
    _toast = toast;
    _waitHelper = waitHelper;
  }

  public void DeleteBomDeleteAllProjects()
  {
    _bomHelper.DeleteBomByDeleteAllBomItems();
    _projectHelper.DeleteAllProjects();
  }

  public void DeleteBomDeleteCopiedBomDeleteAllProjects()
  {
    _bomHelper.DeleteBomByDeleteAllBomItems();
    _waitHelper.PowerNap("xlarge");
    _bomHelper.DeleteBomFromBomList();
    _projectHelper.DeleteAllProjects();
  }

  public void DeleteBomDeleteProject()
  {
    _bomHelper.DeleteBomByDeleteAllBomItems();
    _projectHelper.DeleteAllProjects();
  }
  public void DeleteOrderBOMAndProject()
  {
    _orderHelper.DeleteOrder();
    _spinners.WaitForBigBlueSpinnerToBeInvisible();
    _bomHelper.DeleteBOMFromProject(_scenarioContext.ScenarioInfo.Title);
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

  public void DeleteQuoteOrderBOMProjectFromQuoteOrderList()
  {
    _myQuotesOrdersPage.ClickOrderNumber();
    _spinners.WaitForBigBlueSpinnerToBeInvisible();
    _orderHelper.DeleteOrder();
    _toast.WaitForToastSuccessToBeVisible();
    _myQuotesOrdersPage.WaitUntilOrderNumberIsVisible();
    _myQuotesOrdersPage.ClickOrderNumber();
    _spinners.WaitForBigBlueSpinnerToBeInvisible();
    _orderHelper.DeleteOrder();
    _toast.WaitForToastSuccessToBeVisible();
    _bomDetailPage.ClickBreadcrumbProjectName();
    _projectDetailsPage.WaitUntilCreateNewBomButtonIsVisible();
    _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    _projectDetailsPage.ClickShowAllBomsButton();
    _spinners.WaitForBigBlueSpinnerToBeInvisible();
    _bomHelper.DeleteBomFromBomList();
    _projectHelper.NavigateToProjects();
    _projectHelper.DeleteProject(_scenarioContext.ScenarioInfo.Title);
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
