using hcui_e2e.Helpers.AuditTrail;
using hcui_e2e.Helpers.CustomItemHelper;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomItem;
using hcui_e2e.Pages.Summary;
using hcui_e2e.Pages.Takeoff;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.TestData.CustomItems;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Abstractions;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Steps.TakeoffSteps
{
  [Binding]
  public class CustomItemExtendedSteps
  {
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private CustomItemPage _customItemPage;
    private CreateAndTakeoffItemSliderPage _createAndTakeoffItemSliderPage;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private TakeoffPage _takeoffPage;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private CustomItemHelper _customItemHelper;
    private AuditTrailHelper _auditTrailHelper;
    private Spinners _spinner;

    CustomItemsData _customCountItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[1];
    CustomItemsData _editCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[2];
    CustomItemsData _reTakeoffCustomItem = JsonConvert.DeserializeObject<List<CustomItemsData>>(File.ReadAllText(@"TestData/CustomItems/CustomItemsData.json"))[3];

    public CustomItemExtendedSteps(ScenarioContext scenarioContext, CustomItemPage customItemPage, CreateAndTakeoffItemSliderPage createAndTakeoffItemSliderPage,
      TakeoffOptionsPage takeoffOptionsPage, TakeoffPage takeoffPage, AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage,
      ProjectHelper projectHelper, CustomItemHelper customItemHelper, AuditTrailHelper auditTrailHelper, Spinners spinner)
    {
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _customItemPage = customItemPage;
      _createAndTakeoffItemSliderPage = createAndTakeoffItemSliderPage;
      _takeoffOptionsPage = takeoffOptionsPage;
      _takeoffPage = takeoffPage;
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _projectHelper = projectHelper;
      _customItemHelper = customItemHelper;
      _auditTrailHelper = auditTrailHelper;
      _spinner = spinner;
    }

    [Given(@"the estimator creates a custom item")]
    public void GivenTheEstimatorCreatesACustomItem()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _customItemHelper.CreateAndCommitCustomItem(_scenarioRegionIndustry, _customCountItem.itemDescription, _customCountItem.catalogueNumber, _customCountItem.itemIs, _customCountItem.quantity, _customCountItem.sizeOne, _customCountItem.sizeTwo, _customCountItem.sizeThree, _customCountItem.itemType, _customCountItem.manufacturer, _customCountItem.price, _customCountItem.labor);
    }
 
    [When(@"the estimator edits custom item values")]
    public void WhenTheEstimatorEditsCustomItemValues()
    {
      _customItemHelper.UpdateCustomItem(_scenarioRegionIndustry, _editCustomItem);
    }

    [Then(@"the custom item values are updated in custom items page grid")]
    public void ThenTheCustomItemValuesAreUpdatedInCustomItemsPageGrid()
    {
      _customItemHelper.CheckCustomItemInCustomItemGrid(_scenarioRegionIndustry, _editCustomItem, 0);
    }

    [Then(@"the custom item values are updated in audit trail page grid")]
    public void ThenTheCustomItemValuesAreUpdatedInAuditTrailPageGrid()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _editCustomItem, 0);
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator navigates to audit trail")]
    public void WhenTheEstimatorNavigatesToAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    [When(@"the estimator selects the custom item and click on delete icon")]
    public void WhenTheEstimatorSelectsTheCustomItemAndClickOnDeleteIcon()
    {
      _auditTrailHelper.DeleteItemFromAuditTrail(0);
    }

    [Then(@"the custom item is deleted from audit trail")]
    public void ThenTheCustomItemIsDeletedFromAuditTrail()
    {
      Assert.Equal(0,_auditTrailPage.ReturnNoOfRowsInGrid());
    }

    [Then(@"the custom item is deleted in custom items page")]
    public void ThenTheCustomItemIsDeletedInCustomItemsPage()
    {
      _auditTrailPage.ClickCustomItemsLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _customItemPage.WaitForCatalogNumberHeaderToBeVisible();
       Assert.Equal(0, _customItemPage.ReturnNoOfRowsInGrid());
      _projectHelper.DeleteAllProjects();
    }

    [When(@"the estimator selects a custom item and click on takeoff button enters quantity to retakeoff item")]
    public void WhenTheEstimatorSelectsACustomItemAndClickOnTakeoffButtonEntersQuantityToRetakeoffItem()
    {
      _customItemHelper.RetakeoffCustomItem(_scenarioRegionIndustry, 0, _reTakeoffCustomItem.itemDescription, _reTakeoffCustomItem.quantity);
    }

    [Then(@"the custom item is committed again in audit trail")]
    public void ThenTheCustomItemIsCommittedAgainInAuditTrail()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
       Assert.Equal(2, _auditTrailPage.ReturnNoOfRowsInGrid());
      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _reTakeoffCustomItem, 0);
      _auditTrailHelper.CheckItemInAuditTrailGrid(_scenarioRegionIndustry, _customCountItem, 1);
      //_projectHelper.DeleteAllProjects();
    }
  }
}
