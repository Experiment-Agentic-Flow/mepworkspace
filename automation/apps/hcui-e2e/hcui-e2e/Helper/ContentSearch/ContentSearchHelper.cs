using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core;
using MEP.automation.core.Helper;
using System.Collections;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Helper.Content
{
  public class ContentSearchHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private ContentSearchPage _contentSearchPage;
    private ScenarioContext _scenarioContext;

    public ContentSearchHelper(WebDriverManager webDriverManager, WaitHelper waitHelper, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
      _contentSearchPage = new ContentSearchPage(_webDriverManager);
      _scenarioContext = scenarioContext;
    }

    public void SearchForContent(string contentSource, string catalogNumber)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/search");
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
    }

    public void TakeoffContent(string quantity)
    {
      CommonStepsForTakeoffContent(quantity);
      _contentSearchPage.ClickCommitButton();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
    }

    public void CancelTakeoffContent(string quantity)
    {
      CommonStepsForTakeoffContent(quantity);
      _contentSearchPage.ClickCancelButton();
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
    }

    private void CommonStepsForTakeoffContent(string quantity)
    {
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
      _contentSearchPage.EnterDataInQuantityTextbox(quantity);
    }
  }  
}
