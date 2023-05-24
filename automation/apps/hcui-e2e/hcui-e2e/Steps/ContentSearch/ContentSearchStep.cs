using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.CustomAssembly;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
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
    private CommonHelper _commonHelper;
    private Content chContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[3];
    private Content Cus_naElecLengthAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[13];
    private Content Cus_naElecLnCAssemblies = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[15];
    private Content Cus_naElecLnCAssemblies_ = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[17];
    private Content Cus_naElecLnCAssemblies_2 = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[18];
    private Content Cus_naElecLnCAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[12];
    private Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private Content naElecContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[1];
    private Content naElecCusAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[10];
    private Content naElecLengthAndCountBasedAssemblies = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[8];
    private Content naElecLengthBasedAssemblies = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[7];
    private Content naElecLnCAssemblies = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[14];
    private Content naElecLnCAssemblies_ = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[16];
    private Content naElecLnCAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[11];
    private Content naElecTradeServiceItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[9];
    private Content naMechContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[0];
    private Content ukContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[2];
    private ContentSearchHelper _contentSearchHelper;
    private ContentSearchPage _contentSearchPage;
    private CustomAssemblyHelper _customAssemblyHelper;
    private int index = 0;
    private ProjectHelper _projectHelper;
    private readonly ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private string quantity = "  10  ";

    public ContenteSearchStep(AuditTrailPage auditTrailPage, CommonHelper commonHelper, ContentSearchPage contentSearchPage, CustomAssemblyHelper customAssemblyHelper, ContentSearchHelper contentSearchHelper, ProjectHelper projectHelper, ScenarioContext scenarioContext)
    {
      _auditTrailPage = auditTrailPage;
      _commonHelper = commonHelper;
      _contentSearchHelper = contentSearchHelper;
      _contentSearchPage = contentSearchPage;
      _customAssemblyHelper = customAssemblyHelper;
      _projectHelper = projectHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
    }

    [Then(@"the assembly content is displayed in the audit trail")]
    public void ThenTheAssemblyContentIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(naElecAssembliesContent);

      _projectHelper.DeleteAllProjects();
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

    [Then(@"the content is not displayed in the audit trail")]
    public void ThenTheContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(naMechContent.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Custom Assembly is displayed in the audit trail")]
    public void ThenTheCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(naElecCusAssembliesContent);
    }

    [Then(@"the length and count based assembly content is displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedAssemblyContentIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(naElecLengthAndCountBasedAssemblies);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length and count based assembly content is not displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedAssemblyContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(naElecLengthAndCountBasedAssemblies.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Length and Count based Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountBasedCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLnCAssemblies);
    }

    [Then(@"the Length and Count Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthAndCountCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLnCAssembliesContent);
    }

    [Then(@"the length based assembly content is displayed in the audit trail")]
    public void ThenTheLengthBasedAssemblyContentIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(naElecLengthBasedAssemblies);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based assembly content is not displayed in the audit trail")]
    public void ThenTheLengthBasedAssemblyContentIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(naElecLengthBasedAssemblies.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the Length based Custom Assembly is displayed in the audit trail")]
    public void ThenTheLengthBasedCustomAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLengthAssembliesContent);
    }

    [Then(@"the length based Trade Service item is displayed in the audit trail")]
    public void ThenTheLengthBasedTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(naElecTradeServiceItem);

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the length based Trade Service item is not displayed in the audit trail")]
    public void ThenTheLengthBasedTradeServiceItemIsNotDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForNoDataTextToBeVisible();

      Assert.Equal(naElecTradeServiceItem.NoData, _auditTrailPage.ReturnTextForNoData());

      _projectHelper.DeleteAllProjects();
    }

    [Then(@"the LnC Assembly is displayed in the audit trail")]
    public void ThenTheLnCAssemblyIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLnCAssemblies_);
    }

    [Then(@"the LnC Assembly with Custom Length based item is displayed in the audit trail")]
    public void ThenTheLnCAssemblyWithCustomLengthBasedItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();

      AssertHelper(Cus_naElecLnCAssemblies_2);
    }

    [When(@"the estimator cancels length and count based assembly take off")]
    public void WhenTheEstimatorCancelsLengthAndCountBasedAssemblyTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(naElecLengthAndCountBasedAssemblies, quantity, true);
    }

    [When(@"the estimator cancels length based assembly take off")]
    public void WhenTheEstimatorCancelsLengthBasedAssemblyTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(naElecLengthBasedAssemblies, quantity, true);
    }

    [When(@"the estimator cancels take off")]
    public void WhenTheEstimatorCancelsTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(naElecContent, quantity, true);
    }

    [When(@"the estimator cancels the length based Trade Service item")]
    public void WhenTheEstimatorCancelsTheLengthBasedTradeServiceItem()
    {
      _contentSearchHelper.CancelTakeoffContent(naElecTradeServiceItem, quantity, true);
    }

    [When(@"the estimator choose to Take off a count based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffACountBasedCustomAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to Take off a length and count based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthAndCountBasedCustomAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecLnCAssembliesContent.Source, naElecLnCAssembliesContent.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecLnCAssembliesContent, quantity, true);
    }

    [When(@"the estimator choose to Take off a length based Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthBasedAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecLnCAssemblies.Source, naElecLnCAssemblies.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecLnCAssemblies, quantity, true);
    }

    [When(@"the estimator choose to Take off a length based Custom Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALengthBasedCustomAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecLengthBasedAssemblies.Source, naElecLengthBasedAssemblies.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecLengthBasedAssemblies, quantity, true);
    }

    [When(@"the estimator choose to Take off a LnC Assembly")]
    public void WhenTheEstimatorChooseToTakeOffALnCAssembly()
    {
      _contentSearchHelper.SearchForAssemblyFromCustomItem(naElecLnCAssemblies_.Source, naElecLnCAssemblies_.SearchString);

      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();

      _customAssemblyHelper.AddAssemblyItem();

      _contentSearchHelper.TakeoffCustomAssembly(naElecLnCAssemblies_, quantity, true);
    }

    [When(@"the estimator creates and commits a count and length based Assembly item")]
    public void WhenTheEstimatorCreatesAndCommitsACountAndLengthBasedAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForLengthAndCountBasedAssemblyContent();
      WhenTheEstimatorTakesOffTheLengthAndCountBasedAssemblyContent();
    }

    [When(@"the estimator creates and commits a count based Assembly item")]
    public void WhenTheEstimatorCreatesAndCommitsACountBasedAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForAssemblyContent();
      WhenTheUserTakesOffTheAssemblyContent();
    }

    [When(@"the estimator creates and commits a count based trade service item")]
    public void WhenTheEstimatorCreatesAndCommitsACountBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForContent();
      WhenTheEstimatorTakesOffTheContent();
    }

    [When(@"the estimator creates and commits a length based Assembly item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthBasedAssemblyItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForLengthBasedAssemblyContent();
      WhenTheEstimatorTakesOffTheLengthBasedAssemblyContent();
    }

    [When(@"the estimator creates and commits a length based trade service item")]
    public void WhenTheEstimatorCreatesAndCommitsALengthBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      WhenTheEstimatorSearchesForLengthBasedTradeServiceItem();
      WhenTheEstimatorTakesOffTheLengthBasedTradeServiceItem();
    }

    [When(@"the estimator searches for assembly content")]
    public void WhenTheEstimatorSearchesForAssemblyContent()
    {
      _contentSearchHelper.SearchForAssembly(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);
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

    [When(@"the estimator searches for length and count based assembly content")]
    public void WhenTheEstimatorSearchesForLengthAndCountBasedAssemblyContent()
    {
      _contentSearchHelper.SearchForAssembly(naElecLengthAndCountBasedAssemblies.Source, naElecLengthAndCountBasedAssemblies.SearchString);
    }

    [When(@"the estimator searches for length based assembly content")]
    public void WhenTheEstimatorSearchesForLengthBasedAssemblyContent()
    {
      _contentSearchHelper.SearchForAssembly(naElecLengthBasedAssemblies.Source, naElecLengthBasedAssemblies.SearchString);
    }

    [When(@"the estimator searches for length based Trade Service item")]
    public void WhenTheEstimatorSearchesForLengthBasedTradeServiceItem()
    {
      _contentSearchHelper.SearchContent(naElecTradeServiceItem, _scenarioRegionIndustry);
    }

    [When(@"the estimator takes off a count based Trade service item")]
    public void WhenTheEstimatorTakesOffACountBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      WhenTheEstimatorSearchesForContent();
      WhenTheEstimatorTakesOffTheContent();
    }

    [Given(@"the estimator creates a count based Trade service item")]
    public void GivenTheEstimatorCreatesACountBasedTradeServiceItem()
    {
      _commonHelper.CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchPage.ClickAuditTrailLink();
      WhenTheEstimatorSearchesForContent();
    }

    [When(@"the estimator takes off a length based Trade service item")]
    public void WhenTheEstimatorTakesOffALengthBasedTradeServiceItem()
    {
      _contentSearchPage.ClickAuditTrailLink();
      WhenTheEstimatorSearchesForLengthBasedTradeServiceItem();
      WhenTheEstimatorTakesOffTheLengthBasedTradeServiceItem();
    }

    [When(@"the estimator take off the item")]
    [When(@"the estimator takes off the content")]
    public void WhenTheEstimatorTakesOffTheContent()
    {
      _contentSearchHelper.TakeoffContent(naElecContent, quantity, true);
    }

    [When(@"the estimator takes off the length and count based assembly content")]
    public void WhenTheEstimatorTakesOffTheLengthAndCountBasedAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(naElecLengthAndCountBasedAssemblies, quantity, true);
    }

    [When(@"the estimator takes off the length based assembly content")]
    public void WhenTheEstimatorTakesOffTheLengthBasedAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(naElecLengthBasedAssemblies, quantity, true);
    }

    [When(@"the estimator takes off the length based Trade Service item")]
    public void WhenTheEstimatorTakesOffTheLengthBasedTradeServiceItem()
    {
      _contentSearchHelper.TakeoffContent(naElecTradeServiceItem, quantity, true);
    }

    [When(@"the estimator cancels assembly take off")]
    public void WhenTheUserCancelsAssemblyTakeOff()
    {
      _contentSearchHelper.CancelTakeoffContent(quantity, true);
    }

    [When(@"the estimator takes off the assembly content")]
    public void WhenTheUserTakesOffTheAssemblyContent()
    {
      _contentSearchHelper.TakeoffContent(quantity, true);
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

      Assert.Equal(contentIndustry.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));

      Assert.Equal(contentIndustry.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index));

      Assert.Equal(contentIndustry.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));

      Assert.Equal(contentIndustry.TotalLaborHrs, _auditTrailPage.ReturnTextForTotalLaborHrs(index));

      Assert.Equal(contentIndustry.Origin, _auditTrailPage.ReturnTextForOrigin(index));

      Assert.Equal(contentIndustry.Source, _auditTrailPage.ReturnTextForSource(index));
    }
  }
}
