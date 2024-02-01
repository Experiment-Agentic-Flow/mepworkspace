using MEP.automation.core;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using TechTalk.SpecFlow;
// ReSharper disable IdentifierTypo
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Steps.QuoteSteps;

[Binding]
public class QuoteSteps
{
  private readonly ProjectHelper _projectHelper;
  private readonly ProjectsPage _projectsPage;
  private readonly QuoteHelper _quoteHelper;
  private readonly ScenarioContext _scenarioContext;

  public QuoteSteps( OrderHelper orderHelper, ProjectsPage projectsPage, ProjectHelper projectHelper, QuoteHelper quoteHelper,
    QuoteDetailPage quoteDetailPage, ScenarioContext scenarioContext, WebDriverManager webDriverManager)
  {
    _projectHelper = projectHelper;
    _projectsPage = projectsPage;
    _quoteHelper = quoteHelper;
    _scenarioContext = scenarioContext;
  }

  [Then(@"the quote is created")]
  public void ThenTheQuoteIsCreated()
  {
    _quoteHelper.AssertQuoteDetailPage();
  }

  [Then(@"the quote is sent")]
  public void ThenTheQuoteIsSent()
  {
    _quoteHelper.AssertStatus();
  }

  [Then(@"the quote is visible on the Project Detail page")]
  public void ThenTheQuoteIsVisibleOnTheProjectDetailPage()
  {
  }

  [When(@"the user creates a quote")]
  public void WhenTheUserCreatesAQuote()
  {
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title + " Project");
  }

  [When(@"the user creates a quote and navigates to the Project Detail page")]
  public void WhenTheUserCreatesAQuoteAndNavigatesToTheProjectDetailPage()
  {
    var projectName = _scenarioContext.ScenarioInfo.Title + " Project";
    _quoteHelper.CreateQuote(projectName);
    _quoteHelper.SubmitQuote();
    _projectHelper.NavigateToProjects();
    _projectsPage.DoubleClickOnProjectName(projectName);
  }

  [When(@"the user sends a quote")]
  public void WhenTheUserSendsAQuote()
  {
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title + " Project");
    _quoteHelper.SubmitQuote();

  }
}
