using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.Steps.EstimatesSteps;
using MEP.automation.project.Helper;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps.TakeOffSteps
{
  [Binding]
  public class ItemLibrary_Take_off_Steps
  {
    private AuditTrailPage _auditTrailPage;
    private ContentSearchHelper _contentSearchHelper;
    private EstimateFeatureSteps _estimateFeatureSteps;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private TakeoffOptionsPage _takeoffOptionsPage;

    private int index = 0;
    private string quantity = "10";

    ItemLibrary naElecItem = JsonConvert.DeserializeObject<List<ItemLibrary>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];

    Content naElecFavTradeItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[5];

    Content naElecFavAssemblyItem = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[6];
    public ItemLibrary_Take_off_Steps(AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper, EstimateFeatureSteps estimateFeatureSteps, ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper, TakeoffOptionsPage takeoffOptionsPage)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _estimateFeatureSteps = estimateFeatureSteps;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _takeoffOptionsPage = takeoffOptionsPage;
    }

    [When(@"the estimator take off an item without drawing")]
    public void WhenTheEstimatorTakeOffAnItemWithoutDrawing()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForItemLibrary(naElecItem.Source);
      _contentSearchHelper.TakeoffContent(quantity);
    }

    [Then(@"the favorite Trade Service item is displayed in the audit trail")]
    public void ThenTheFavoriteTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      Fav_Assertions(naElecFavTradeItem);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the favorite Assembly item is displayed in the audit trail")]
    public void ThenTheFavoriteAssemblyItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      Fav_Assertions(naElecFavAssemblyItem);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item is displayed in the audit trail")]
    [Then(@"the favorite item is displayed in the audit trail")]
    public void ThenTheFavoriteItemIsDisplayedInTheAuditTrail()
    {
      _auditTrailPage.WaitForItemDescriptionToBeVisible();
      Assertions(naElecItem);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator take off a favorite Trade Service item")]
    [When(@"the estimator take off a favorite item")]
    public void WhenTheEstimatorTakeOffAFavoritesItem()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForFavorites();
      _contentSearchHelper.TakeoffContent(quantity);
    }
  
    [When(@"the estimator take off a favorite Assembly item")]
    public void WhenTheEstimatorTakeOffAFavoritesAssemblyItem()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForFavorites();
      _contentSearchHelper.TakeoffContent(quantity,true);
    }

    #region private method #1
    private void Assertions(ItemLibrary region)
    {
      Assert.Equal(region.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));
      Assert.Equal(region.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
      Assert.Equal(region.Size, _auditTrailPage.ReturnTextForSize(index));
      Assert.Equal(region.CountQuantity, _auditTrailPage.ReturnTextForCount(index));
      Assert.Equal(region.Price, _auditTrailPage.ReturnTextForPrice(index));
      Assert.Equal(region.Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
      Assert.Equal(region.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));
      Assert.Equal(region.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index));
      Assert.Equal(region.Origin, _auditTrailPage.ReturnTextForOrigin(index));
      Assert.Equal(region.Source, _auditTrailPage.ReturnTextForSource(index));
      Assert.Equal(region.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(index));
      Assert.Equal(region.Drawing, _auditTrailPage.ReturnTextForDrawing(index));
      Assert.Equal(region.NetPrice, _auditTrailPage.ReturnTextForNetPrice(index));
      Assert.Equal(region.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
      Assert.Equal(region.TotalLaborHrs, _auditTrailPage.ReturnTextForTotalLaborHrs(index));

    }
    #endregion

    #region private method #2
    private void Fav_Assertions(Content region)
    {
      Assert.Equal(region.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));
      Assert.Equal(region.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
      Assert.Equal(region.Size, _auditTrailPage.ReturnTextForSize(index));
      Assert.Equal(region.Price, _auditTrailPage.ReturnTextForPrice(index));
      Assert.Equal(region.LaborHrs, _auditTrailPage.ReturnTextForLaborHrs(index));
      Assert.Equal(region.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));
      Assert.Equal(region.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index));
      Assert.Equal(region.Origin, _auditTrailPage.ReturnTextForOrigin(index));
      Assert.Equal(region.Source, _auditTrailPage.ReturnTextForSource(index));
      Assert.Equal(region.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(index));
      Assert.Equal(region.Drawing, _auditTrailPage.ReturnTextForDrawing(index));
      Assert.Equal(region.NetPrice, _auditTrailPage.ReturnTextForNetPrice(index));
      Assert.Equal(region.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
      Assert.Equal(region.TotalLaborHrs, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
    }
    #endregion
    #region private method #3
    private void CommonStepsTillTakeOffWithoutDrawings()
    {
      _projectHelper.NavigateToProjects();
      _estimateFeatureSteps.GivenTheEstimatorHasCreatedAnEstimateInAProject();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }
    #endregion

  }
}


