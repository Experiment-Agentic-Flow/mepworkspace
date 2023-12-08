using System.Collections.Generic;
using System.IO;
using MEP.automation.core;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.Pages;
using sxui_e2e.TestData;
using sxui_e2e.TestData.QuotesData;
using TechTalk.SpecFlow;

namespace sxui_e2e.Steps.QuoteSteps;

[Binding]
public class QuoteSteps
{
  private BOMCreation _bOMCreation;
  private BOMDetailPage _bOMDetailPage;
  private BOMHelper _bOMHelper;
  private ProjectFields _projectFields;
  private static List<ProjectFields> _projectFieldsDataAll;
  private ProjectHelper _projectHelper;
  private QuotesAssertHelper _quotesAssertHelper;
  private QuoteDetailPage _quoteDetailPage;
  private QuotesFields _quotesFields;
  private static List<QuotesFields> _quotesFieldsDataAll;
  private ScenarioContext _scenarioContext;
  private WebDriverManager _webDriverManager;

  public QuoteSteps(BOMDetailPage bOMDetailPage, BOMHelper bOMHelper, ProjectHelper projectHelper,QuotesAssertHelper quotesAssertHelper,
    QuoteDetailPage quoteDetailPage, ScenarioContext scenarioContext, WebDriverManager webDriverManager)
  {
    _bOMCreation = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"))[0];
    _bOMDetailPage = bOMDetailPage;
    _bOMHelper = bOMHelper;
    _projectFieldsDataAll = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"));
    _projectFields = _projectFieldsDataAll[0];
    _projectHelper = projectHelper;
    _quotesAssertHelper = quotesAssertHelper;
    _quoteDetailPage = quoteDetailPage;
    _quotesFieldsDataAll = JsonConvert.DeserializeObject<List<QuotesFields>>(File.ReadAllText(@"TestData/QuotesData/QuotesData.json"));
    _quotesFields = _quotesFieldsDataAll[0];
    _scenarioContext = scenarioContext;
    _webDriverManager = webDriverManager;
  }

  [Then(@"the quote is created")]
  public void ThenTheQuoteIsCreated()
  {
    _quotesAssertHelper.AssertQuoteDetailPage(_quotesFields);
  }

  [When(@"the user creates a quote")]
  public void WhenTheUserCreatesAQuote()
  {
    CreateQuote(_scenarioContext.ScenarioInfo.Title + " Project");
  }

  private void CreateQuote(string projectName, string type = "manual")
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
