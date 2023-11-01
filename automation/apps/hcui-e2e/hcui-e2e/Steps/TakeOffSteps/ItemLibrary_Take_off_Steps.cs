using hcui_e2e.Helpers.Common;
using hcui_e2e.Helpers.Content;
using hcui_e2e.Helpers.ItemLibrary;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.TakeoffOptions;
using hcui_e2e.Steps.EstimatesSteps;
using hcui_e2e.TestData;
using MEP.automation.core.Pages;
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
    private CommonHelper _commonHelper;
    private ContentSearchHelper _contentSearchHelper;
    private EstimateFeatureSteps _estimateFeatureSteps;
    private ItemHelper _itemHelper;
    private ItemLibraryHelper _itemLibraryHelper;
    private ProjectHelper _projectHelper;
    private Spinners _spinner;
    private TakeoffOptionsPage _takeoffOptionsPage;
    private int index = 0;
    private string quantity = "10";
    private EstimateLineItemData lengthAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[1];
    private EstimateLineItemData lncAssembly = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/customAssembly/Assemblies.json"))[4];
    private EstimateLineItemData naElecAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];
    private EstimateLineItemData naElecFavAssemblyItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[6];
    private EstimateLineItemData naElecFavTradeItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[5];
    private EstimateLineItemData naElecItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[2];
    private EstimateLineItemData naElecItem_lengthBased = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[3];
    private EstimateLineItemData naElecItem_EmptySize = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ItemLibrary.json"))[10];

    public ItemLibrary_Take_off_Steps(
      AuditTrailPage auditTrailPage, ContentSearchHelper contentSearchHelper,
      CommonHelper commonHelper, Spinners spinners, TakeoffOptionsPage takeoffOptionsPage,
      EstimateFeatureSteps estimateFeatureSteps, ItemHelper ItemHelper,
      ItemLibraryHelper itemLibraryHelper, ProjectHelper projectHelper
      )

    {
      _auditTrailPage = auditTrailPage;
      _contentSearchHelper = contentSearchHelper;
      _estimateFeatureSteps = estimateFeatureSteps;
      _itemHelper = ItemHelper;
      _itemLibraryHelper = itemLibraryHelper;
      _projectHelper = projectHelper;
      _commonHelper = commonHelper;
      _spinner = spinners;
      _takeoffOptionsPage = takeoffOptionsPage;
    }

    [Given(@"the estimator has created a project, estimate and take off without drawing")]
    public void GivenTheEstimatorHasCreatedAProjectEstimateAndTakeOffWithoutDrawing()
    {
      CommonStepsTillTakeOffWithoutDrawings();
    }

    [Given(@"the estimator takeoff a count based Item Library item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedItemLibraryItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemInFullscreen();
    }

    [Given(@"the estimator takeoff a count based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedTradeServiceFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedTradeServiceItemFromFavoritesInFullscreen();
    }

    [Given(@"the estimator takeoff a length based Item Library item in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedItemLibraryItemInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemInFullscreen();
    }

    [Given(@"the estimator takeoff a Count based Item Library item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffACountBasedItemLibraryItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffACountBasedItemLibraryItemInGraphical();
    }

    [Given(@"the estimator takeoff a Length based Item Library item in Graphical Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedItemLibraryItemInGraphicalTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedItemLibraryItemInGraphical();
    }

    [Given(@"the estimator takeoff a length based Trade Service item from Favorites in Fullscreen Takeoff")]
    public void GivenTheEstimatorTakeoffALengthBasedTradeServiceFromFavoritesInFullscreenTakeoff()
    {
      _commonHelper.CommonStepsToTakeoffALengthBasedTradeServiceItemFromFavoritesInFullscreen();
    }

    [Then(@"the favorite Assembly item is displayed in the audit trail")]
    public void ThenTheFavoriteAssemblyItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Fav_Assertions(naElecFavAssemblyItem);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the item is displayed in the audit trail")]
    [Then(@"the favorite item is displayed in the audit trail")]
    public void ThenTheFavoriteItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assertions(naElecItem);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the favorite Trade Service item is displayed in the audit trail")]
    public void ThenTheFavoriteTradeServiceItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Fav_Assertions(naElecFavTradeItem);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [Then(@"the Length Based item is displayed in the audit trail")]
    public void ThenTheLengthBasedItemIsDisplayedInTheAuditTrail()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      Assertions(naElecItem_lengthBased);
      _projectHelper.DeleteAllProjects();
      _itemLibraryHelper.DeleteAllItemLists();
    }

    [When(@"the estimator take off a count based Assembly")]
    public void WhenTheEstimatorTakeOffACountBasedAssembly()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForAssembly(naElecAssembliesContent.Source, naElecAssembliesContent.SearchString);
      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [When(@"the estimator take off a count item without drawing")]
    public void WhenTheEstimatorTakeOffACountItemWithoutDrawing()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForItemLibrary(naElecItem.Source);
      _itemHelper.TakeoffItem(naElecItem, quantity);
      _contentSearchHelper.CommonStepsAfterTakeoffAssembly();
    }

    [When(@"the estimator take off a favorite Assembly item")]
    public void WhenTheEstimatorTakeOffAFavoritesAssemblyItem()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForFavorites();
      _contentSearchHelper.TakeoffContent(quantity, true);
    }

    [When(@"the estimator take off a favorite Trade Service item")]
    [When(@"the estimator take off a favorite item")]
    public void WhenTheEstimatorTakeOffAFavoritesItem()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForFavorites();
      _contentSearchHelper.TakeoffContent(quantity);
    }

    [When(@"the estimator take off a length based Assembly")]
    public void WhenTheEstimatorTakeOffALengthBasedAssembly()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForAssembly(lengthAssembly.Source, lengthAssembly.SearchString);
      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [When(@"the estimator take off a LnC Assembly")]
    public void WhenTheEstimatorTakeOffALnCAssembly()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForAssembly(lncAssembly.Source, lncAssembly.SearchString);
      _contentSearchHelper.CommonStepsBeforeTakeoffAssembly();
    }

    [When(@"the estimator take off a length based item without drawing")]
    [When(@"the estimator take off an item without drawing")]
    public void WhenTheEstimatorTakeOffAnItemWithoutDrawing()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      _contentSearchHelper.SearchForItemLibrary(naElecItem_lengthBased.Source);
      _itemHelper.TakeoffItem(naElecItem_lengthBased, quantity);
      _contentSearchHelper.CommonStepsAfterTakeoffAssembly();
    }

    [Given(@"the estimator takeoff multiple count based item library items")]
    public void GivenTheEstimatorTakeoffMultipleCountBasedItemLibraryItems()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForItemLibrary(naElecItem.Source);
        _itemHelper.TakeoffItem(naElecItem, quantity);
        _contentSearchHelper.CommonStepsAfterTakeoffAssembly();
      }
    }

    [Given(@"the estimator takeoff multiple length based item library items")]
    public void GivenTheEstimatorTakeoffMultipleLengthBasedItemLibraryItems()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForItemLibrary(naElecItem_lengthBased.Source);
        _itemHelper.TakeoffItem(naElecItem_lengthBased, quantity);
        _contentSearchHelper.CommonStepsAfterTakeoffAssembly();
      }
    }

    [Given(@"the estimator takeoff multiple instance empty size item library item")]
    public void GivenTheEstimatorTakeoffMultipleInstanceEmptySizeItemLibraryItem()
    {
      CommonStepsTillTakeOffWithoutDrawings();
      for (int i = 0; i < 2; i++)
      {
        _contentSearchHelper.SearchForItemLibrary(naElecItem_EmptySize.Source);
        _itemHelper.TakeoffItem(naElecItem_EmptySize, quantity);
        _contentSearchHelper.CommonStepsAfterTakeoffAssembly();
      }
    }

    #region private method #1

    private void Assertions(EstimateLineItemData item)
    {
      Assert.Equal(item.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));
      Assert.Equal(item.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
      Assert.Equal(item.Size, _auditTrailPage.ReturnTextForSize(index));
      Assert.Equal(item.Price, _auditTrailPage.ReturnTextForPrice(index));
      Assert.Equal(item.Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
      Assert.Equal(item.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));
      Assert.Equal(item.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index));
      Assert.Equal(item.Origin, _auditTrailPage.ReturnTextForOrigin(index));
      Assert.Equal(item.Source, _auditTrailPage.ReturnTextForSource(index));
      Assert.Equal(item.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(index));
      Assert.Equal(item.Drawing, _auditTrailPage.ReturnTextForDrawing(index));
      Assert.Equal(item.NetPrice, _auditTrailPage.ReturnTextForNetPrice(index));
      Assert.Equal(item.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
      Assert.Equal(item.TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
      Assert.Equal(item.WorkBreakdown, _auditTrailPage.ReturnTextForWorkBreakdown(index));

      if (item.Count.Equals(""))
      {
        Assert.Equal(item.Length, _auditTrailPage.ReturnTextForLength(index));
      }
      else
      {
        Assert.Equal(item.Count, _auditTrailPage.ReturnTextForCount(index));
      }
    }

    #endregion private method #1

    #region private method #2

    private void Fav_Assertions(EstimateLineItemData content)
    {
      Assert.Equal(content.CatalogNumber, _auditTrailPage.ReturnTextForCatalogNumber(index));
      Assert.Equal(content.ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
      Assert.Equal(content.Size, _auditTrailPage.ReturnTextForSize(index));
      Assert.Equal(content.Price, _auditTrailPage.ReturnTextForPrice(index));
      Assert.Equal(content.Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
      Assert.Equal(content.PriceUnit, _auditTrailPage.ReturnTextForPriceUnit(index));
      Assert.Equal(content.LaborUnit, _auditTrailPage.ReturnTextForLaborUnit(index));
      Assert.Equal(content.Origin, _auditTrailPage.ReturnTextForOrigin(index));
      Assert.Equal(content.Source, _auditTrailPage.ReturnTextForSource(index));
      Assert.Equal(content.DiscountMultiplier, _auditTrailPage.ReturnTextForDiscountMultiplier(index));
      Assert.Equal(content.Drawing, _auditTrailPage.ReturnTextForDrawing(index));
      Assert.Equal(content.NetPrice, _auditTrailPage.ReturnTextForNetPrice(index));
      Assert.Equal(content.TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
      Assert.Equal(content.TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
      Assert.Equal(content.WorkBreakdown, _auditTrailPage.ReturnTextForWorkBreakdown(index));
    }

    #endregion private method #2

    #region private method #3

    private void CommonStepsTillTakeOffWithoutDrawings()
    {
      _projectHelper.NavigateToProjects();
      _estimateFeatureSteps.GivenTheEstimatorHasCreatedAnEstimateInAProject();
      _takeoffOptionsPage.ClickContinueWithoutDrawingButton();
    }

    #endregion private method #3
  }
}
