using System;
using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.project.Helper;
using MEP.automation.project.Pages;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.ProjectData;
using TechTalk.SpecFlow;
using Xunit;

// ReSharper disable IdentifierTypo
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Steps.QuoteSteps;

[Binding]
public class QuoteSteps
{
  private static List<BOMCreation> _bOMCreationDataAll;
  private static List<ProjectDetailsData> _projectDetailsData;
  private readonly ProjectDetailsPage _projectDetailPage;
  private readonly ProjectHelper _projectHelper;
  private readonly ProjectsPage _projectsPage;
  private readonly QuoteHelper _quoteHelper;
  private readonly ScenarioContext _scenarioContext;
  private readonly SetUpTearDownHelper _setUpTearDownHelper;
  private BOMCreation _bOMFieldsAccubidClassic;
  private ProjectFields _projectFields;
  private ProjectDetailsData _quoteAndOrder;

  public QuoteSteps(OrderHelper orderHelper, ProjectDetailsPage projectDetailPage, ProjectsPage projectsPage, ProjectHelper projectHelper, QuoteHelper quoteHelper,
    QuoteDetailsPage quoteDetailPage, ScenarioContext scenarioContext, WebDriverManager webDriverManager, SetUpTearDownHelper setUpTearDownHelper)
  {
    _projectDetailPage = projectDetailPage;
    _projectHelper = projectHelper;
    _projectsPage = projectsPage;
    _quoteHelper = quoteHelper;
    _scenarioContext = scenarioContext;
    _setUpTearDownHelper = setUpTearDownHelper;
    _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
    _bOMCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"));
    _bOMFieldsAccubidClassic = _bOMCreationDataAll[0];
    _projectDetailsData = JsonConvert.DeserializeObject<List<ProjectDetailsData>>(File.ReadAllText(@"TestData/ProjectData/ProjectDetailsData.json"));
    _quoteAndOrder = _projectDetailsData[1];
  }

  [Then(@"the quote is created")]
  public void ThenTheQuoteIsCreated()
  {
    _quoteHelper.AssertQuoteDetailPage();
    _setUpTearDownHelper.DeleteQuoteBomProjects();
  }

  [Then(@"the quote is sent")]
  public void ThenTheQuoteIsSent()
  {
    _quoteHelper.AssertStatus();
    _setUpTearDownHelper.DeleteQuoteBomProjects();
  }

  [Then(@"the quote is visible on the Project Detail page")]
  public void ThenTheQuoteIsVisibleOnTheProjectDetailPage()
  {
    var date = DateTime.Now.ToString("MM/dd/yyyy");

    Assert.Equal(QuoteHelper.QuoteNumber, _projectDetailPage.ReturnQuoteId());
    Assert.Equal(_quoteAndOrder.Supplier, _projectDetailPage.ReturnSupplier());
    Assert.Equal(_quoteAndOrder.Type, _projectDetailPage.ReturnType());
    Assert.Equal(_quoteAndOrder.BomName, _projectDetailPage.ReturnBomName());
    Assert.Equal(_quoteAndOrder.RequiredByDate, _projectDetailPage.ReturnRequiredByDate());
    Assert.Equal(_quoteAndOrder.TotalCost, _projectDetailPage.ReturnTotalCost());
    Assert.Equal(date, _projectDetailPage.ReturnLastModified());
    _setUpTearDownHelper.DeleteQuoteBomProjectsFromProjectDetails();
  }

  [When(@"the user creates a quote")]
  public void WhenTheUserCreatesAQuote()
  {
    _setUpTearDownHelper.SetupProjectAndBOM(_bOMFieldsAccubidClassic, _projectFields);
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
  }

  [When(@"the user creates a quote and navigates to the Project Detail page")]
  public void WhenTheUserCreatesAQuoteAndNavigatesToTheProjectDetailPage()
  {
    _setUpTearDownHelper.SetupProjectAndBOM(_bOMFieldsAccubidClassic, _projectFields);
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
    _quoteHelper.SubmitQuote();
    _projectHelper.NavigateToProjects();
    _projectsPage.DoubleClickOnProjectName(_scenarioContext.ScenarioInfo.Title);
  }

  [When(@"the user sends a quote")]
  public void WhenTheUserSendsAQuote()
  {
    _setUpTearDownHelper.SetupProjectAndBOM(_bOMFieldsAccubidClassic, _projectFields);
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
    _quoteHelper.SubmitQuote();
  }
}
