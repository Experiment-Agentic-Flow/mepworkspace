using System;
using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData.ProjectData;
using TechTalk.SpecFlow;
using Xunit;

// ReSharper disable IdentifierTypo
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Steps.QuoteSteps;

[Binding]
public class QuoteSteps
{
  private readonly ProjectDetailPage _projectDetailPage;
  private readonly ProjectHelper _projectHelper;
  private readonly ProjectsPage _projectsPage;
  private readonly QuoteHelper _quoteHelper;
  private readonly ScenarioContext _scenarioContext;
  private static List<ProjectDetailsData>  _projectDetailsData;
  private ProjectDetailsData _quoteAndOrder;

  public QuoteSteps( OrderHelper orderHelper, ProjectDetailPage projectDetailPage, ProjectsPage projectsPage, ProjectHelper projectHelper, QuoteHelper quoteHelper,
    QuoteDetailPage quoteDetailPage, ScenarioContext scenarioContext, WebDriverManager webDriverManager)
  {
    _projectDetailPage = projectDetailPage;
    _projectHelper = projectHelper;
    _projectsPage = projectsPage;
    _quoteHelper = quoteHelper;
    _scenarioContext = scenarioContext;
    _projectDetailsData = JsonConvert.DeserializeObject<List<ProjectDetailsData>>(File.ReadAllText(@"TestData/ProjectData/ProjectDetailsData.json"));
    _quoteAndOrder = _projectDetailsData[1];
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
    var date = DateTime.Now.ToString("MM/dd/yyyy");

    Assert.Equal(QuoteHelper.QuoteNumber, _projectDetailPage.ReturnTextQuoteNumber());
    Assert.Equal(_quoteAndOrder.Supplier, _projectDetailPage.ReturnTextSupplier());
    Assert.Equal(_quoteAndOrder.Type, _projectDetailPage.ReturnTextType());
    Assert.Equal(_quoteAndOrder.BomName, _projectDetailPage.ReturnTextBomName());
    Assert.Equal(_quoteAndOrder.RequiredByDate, _projectDetailPage.ReturnTextRequiredByDate());
    Assert.Equal(date, _projectDetailPage.ReturnTextLastModified());
    Assert.Equal(_quoteAndOrder.TotalCost, _projectDetailPage.ReturnTextTotalCost());
    Assert.Equal(_quoteAndOrder.TotalQuantity, _projectDetailPage.ReturnTextTotalQuantity());
    _projectHelper.DeleteAllProjects();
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
    _projectDetailPage.ClickShowAllQuotesAndOrders();
  }

  [When(@"the user sends a quote")]
  public void WhenTheUserSendsAQuote()
  {
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title + " Project");
    _quoteHelper.SubmitQuote();

  }
}
