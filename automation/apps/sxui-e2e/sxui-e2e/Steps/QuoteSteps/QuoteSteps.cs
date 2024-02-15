using System.Collections.Generic;
using System.IO;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using sxui_e2e.Helper;
using sxui_e2e.TestData;
using TechTalk.SpecFlow;

// ReSharper disable IdentifierTypo
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Steps.QuoteSteps;

[Binding]
public class QuoteSteps
{
  private static List<BOMCreation> _bOMCreationDataAll;
  private readonly QuoteHelper _quoteHelper;
  private readonly ScenarioContext _scenarioContext;
  private readonly SetUpTearDownHelper _setUpTearDownHelper;
  private BOMCreation _bOMFieldsAccubidClassic;
  private ProjectFields _projectFields;

  public QuoteSteps(QuoteHelper quoteHelper, ScenarioContext scenarioContext, SetUpTearDownHelper setUpTearDownHelper)
  {
    _quoteHelper = quoteHelper;
    _scenarioContext = scenarioContext;
    _setUpTearDownHelper = setUpTearDownHelper;
    _projectFields = JsonConvert.DeserializeObject<List<ProjectFields>>(File.ReadAllText(@"TestData/ProjectFieldsData.json"))[0];
    _bOMCreationDataAll = JsonConvert.DeserializeObject<List<BOMCreation>>(File.ReadAllText(@"TestData/BOMData/BOMCreation.json"));
    _bOMFieldsAccubidClassic = _bOMCreationDataAll[0];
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

  [When(@"the user creates a quote")]
  public void WhenTheUserCreatesAQuote()
  {
    _setUpTearDownHelper.SetupProjectAndBOM(_bOMFieldsAccubidClassic, _projectFields);
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
  }

  [When(@"the user sends a quote")]
  public void WhenTheUserSendsAQuote()
  {
    _setUpTearDownHelper.SetupProjectAndBOM(_bOMFieldsAccubidClassic, _projectFields);
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
    _quoteHelper.SubmitQuote();
  }
}
