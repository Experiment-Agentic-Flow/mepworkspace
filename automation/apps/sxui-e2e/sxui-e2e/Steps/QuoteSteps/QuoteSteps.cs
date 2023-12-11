using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;
// ReSharper disable IdentifierTypo
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Steps.QuoteSteps;

[Binding]
public class QuoteSteps
{
  private readonly BOMCreation _bOMCreation;
  private readonly BOMDetailPage _bOMDetailPage;
  private readonly BOMHelper _bOMHelper;
  private readonly ProjectFields _projectFields;
  private readonly ProjectHelper _projectHelper;
  private readonly QuoteHelper _quoteHelper;
  private readonly QuoteDetailPage _quoteDetailPage;
  private readonly ScenarioContext _scenarioContext;
  private readonly WebDriverManager _webDriverManager;

  public QuoteSteps(BOMDetailPage bOMDetailPage, BOMHelper bOMHelper, ProjectHelper projectHelper, QuoteHelper quoteHelper,
    QuoteDetailPage quoteDetailPage, ScenarioContext scenarioContext, WebDriverManager webDriverManager)
  {
    _bOMCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
    _bOMDetailPage = bOMDetailPage;
    _bOMHelper = bOMHelper;
    var projectFieldsDataAll = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"));
    _projectFields = projectFieldsDataAll[0];
    _projectHelper = projectHelper;
    _quoteDetailPage = quoteDetailPage;
    _quoteHelper = quoteHelper;
    _scenarioContext = scenarioContext;
    _webDriverManager = webDriverManager;
  }

  [Then(@"the quote is created")]
  public void ThenTheQuoteIsCreated()
  {
    _quoteHelper.AssertQuoteDetailPage();
  }

  [When(@"the user creates a quote")]
  public void WhenTheUserCreatesAQuote()
  {
    CreateQuote(_scenarioContext.ScenarioInfo.Title + " Project");
  }

  private void CreateQuote(string projectName)
  {
    _webDriverManager.WebDriver.Manage().Window.Maximize();
    _projectHelper.CreateProject(projectName, _projectFields);
    _bOMHelper.CreateBOM(_bOMCreation);
    _bOMDetailPage.WaitUntilBOMGroupingVisible();
    _bOMDetailPage.WaitUntilCheckBoxVisible();
    _bOMDetailPage.ClickCheckbox();
    _quoteDetailPage.WaitUntilCreateQuoteButtonClickable();
    _quoteDetailPage.ClickCreateQuoteButton();
    _quoteDetailPage.WaitUntilSaveButtonClickable();
  }
}
