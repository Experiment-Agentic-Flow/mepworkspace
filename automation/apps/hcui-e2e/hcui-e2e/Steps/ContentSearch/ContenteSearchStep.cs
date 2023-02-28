using hcui_e2e.Helpers.Content;
using hcui_e2e.Pages.AuditTrail;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.ContentSearch
{
  [Binding]
  public sealed class ContenteSearchStep
  {
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private ProjectHelper _projectHelper;
    private readonly ScenarioContext _scenarioContext;

    private int index = 0;
    private string quantity = "  10  ";
    

    Content naMechContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[0];
    Content naElecContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    Content ukContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[2];
    Content chContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[3];
    Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];

    public ContenteSearchStep(AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _auditTrailPage = auditTrailPage;      
      _contentSearchHelper = contentSearchHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
    }

    [When(@"the estimator searches for content")]
    public void WhenTheEstimatorSearchesForContent()
    {
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      
      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
          _contentSearchHelper.SearchForContent(naMechContent.Source, naMechContent.CatalogNumber);
          break;
        case "USElec":          
        case "CAElec":
          _contentSearchHelper.SearchForContent(naElecContent.Source, naElecContent.CatalogNumber);
          break;
        case "UKMech":
        case "UKElec":
          _contentSearchHelper.SearchForContent(ukContent.Source, ukContent.CatalogNumber);
          break;
        case "CHMech":
        case "CHElec":
          _contentSearchHelper.SearchForContent(chContent.Source, chContent.CatalogNumber);
          break;
        default:
          break;
      }
    }

    [When(@"the estimator searches for assembly content")]
    public void WhenTheEstimatorSearchesForAssemblyContent()
    {
      _contentSearchHelper.SearchForContent(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);
    }

    [When(@"the estimator takes off the content")]
    public void WhenTheEstimatorTakesOffTheContent()
    {
      _contentSearchHelper.TakeoffContent(quantity);
    }

    [When(@"the estimator takes off the assembly content")]
    public void WhenTheUserTakesOffTheAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(quantity, true);
    }

    [Then(@"the content is displayed in the audit trail")]
    public void ThenTheContentIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      var scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
          AssertHelper(naMechContent);
          break;        
        case "USElec":
        case "CAElec":
          AssertHelper(naElecContent);
          break;
        case "UKMech":
        case "UKElec":
          AssertHelper(ukContent);
          break;        
        case "CHMech":          
        case "CHElec":
          AssertHelper(chContent);
          break;
        default:
          break;
      }
      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the assembly content is displayed in the audit trail")]
    public void ThenTheAssemblyContentIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      AssertHelper(naElecAssembliesContent);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator cancels take off")]
    public void WhenTheEstimatorCancelsTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(quantity);
    }

    [When(@"the estimator cancels assembly take off")]
    public void WhenTheUserCancelsAssemblyTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(quantity, true);
    }


    [Then(@"the content is not displayed in the audit trail")]
    public void ThenTheContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNotDataTextToBeVisible();
      Assert.Equal(naMechContent.NoData, _auditTrailPage.ReturnTextForNoData());
      _projectHelper.DeleteAllProjects();
    }

    private void AssertHelper(Content contentIndustry)
    {
      Assert.Equal(contentIndustry.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));
      Assert.Equal(contentIndustry.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));

      if (contentIndustry != chContent)
      {
        Assert.Equal(contentIndustry.Size, _auditTrailPage.ReturnTextForSize(index));
      }      

      Assert.Equal(contentIndustry.WorkBreakdown, _auditTrailPage.ReturnTextForWorkBreakdown(index));
      Assert.Equal(contentIndustry.Drawing, _auditTrailPage.ReturnTextForDrawing(index));

      if (contentIndustry.Measure == "C")
      {
          Assert.Equal(contentIndustry.Quantity, _auditTrailPage.ReturnTextForCount(index));
      }
      else
      {
        Assert.Equal(contentIndustry.Quantity, _auditTrailPage.ReturnTextForLength(index));

      }


      Assert.Equal(contentIndustry.Price, _auditTrailPage.ReturnTextForPrice(index));
      Assert.Equal(contentIndustry.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(index));
      Assert.Equal(contentIndustry.NetPrice, _auditTrailPage.ReturnTextForNetPrice(index));
      Assert.Equal(contentIndustry.LaborHrs, _auditTrailPage.ReturnTextForLaborHrs(index));
      // Need to check Test data change or code change
      Assert.Equal(contentIndustry.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));
      Assert.Equal(contentIndustry.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index)); 
      // changes done :
      // 1) Test data change => Removed PriceLaborUnit and add Price Unit and Labor Unit
      // 2) Modified the above Assert statement
      // 3) Added Assert for Labor Unit

      Assert.Equal(contentIndustry.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
      Assert.Equal(contentIndustry.TotalLaborHrs, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
      Assert.Equal(contentIndustry.Origin, _auditTrailPage.ReturnTextForOrigin(index));
      Assert.Equal(contentIndustry.Source, _auditTrailPage.ReturnTextForSource(index));
    }
  }
}
