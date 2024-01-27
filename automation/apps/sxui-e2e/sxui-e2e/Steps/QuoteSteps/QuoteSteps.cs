using sxui_e2e.Helper;
using TechTalk.SpecFlow;

// ReSharper disable IdentifierTypo
// ReSharper disable InconsistentNaming

namespace sxui_e2e.Steps.QuoteSteps;

[Binding]
public class QuoteSteps
{
  private readonly QuoteHelper _quoteHelper;
  private readonly ScenarioContext _scenarioContext;

  public QuoteSteps(QuoteHelper quoteHelper, ScenarioContext scenarioContext)
  {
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

  [When(@"the user creates a quote")]
  public void WhenTheUserCreatesAQuote()
  {
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
  }

  [When(@"the user sends a quote")]
  public void WhenTheUserSendsAQuote()
  {
    _quoteHelper.CreateQuote(_scenarioContext.ScenarioInfo.Title);
    _quoteHelper.SubmitQuote();
  }
}
