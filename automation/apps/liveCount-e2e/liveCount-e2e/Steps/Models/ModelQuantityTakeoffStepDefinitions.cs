using liveCount_e2e.Helper;
using liveCount_e2e.Pages.Models;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace liveCount_e2e
{
  [Binding]
  public class ModelQuantityTakeoffStepDefinitions
  {
    private ModelsSetupHelper _modelsSetupHelper;
    private ModelsPage _modelsPage;
    private WaitHelper _waitHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffItemDto _takeoffItemDataProvided;
    private Spinners _spinners;
    private int Count = 4;
    private string ActualValueReturnedFromItemQtyCell;
    private string ActualValueReturnedFromElementQtyCell;
    private string EditedValueReturnedFromElementQtyCell;
    private string cleanedInput;
    private string UndoValueReturnedFromElementQtyCell;

    public ModelQuantityTakeoffStepDefinitions(
          ModelsSetupHelper modelsSetupHelper,
          ModelsPage modelsPage,
          WaitHelper waitHelper,
          TakeoffManagerTablePage takeoffManagerTablePage,
          TakeoffItemDto takeoffItemDataProvided,
           Spinners spinners)
    {
      _modelsSetupHelper = modelsSetupHelper;
      _modelsPage = modelsPage;
      _waitHelper = waitHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _spinners = spinners;
    }

    [When(@"And added a model to a job and navigated to the added model")]
    [Given(@"And added a model to a job and navigated to the added model")]
    public void GivenAndAddedAModelToAJobAndNavigatedToTheAddedModel_()
    {
      _modelsSetupHelper.AddAModelToJob();
      _modelsPage.ClickOnFirstModelThumbnail();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("xlarge");
    }

    [When(@"the estimator changes the takeoff element level value for a Takeoff Quantity")]
    public void WhenTheEstimatorChangesTheTakeoffElementLevelValueForATakeoffQuantity()
    {
      _waitHelper.PowerNap("xlarge");
      _waitHelper.PowerNap("xlarge");
      ActualValueReturnedFromItemQtyCell = _takeoffManagerTablePage.GetGridCellValueByIndex("count", 0);
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _takeoffItemDataProvided.Count = Count;
      ActualValueReturnedFromElementQtyCell = _takeoffManagerTablePage.GetGridCellValueByIndex("count", 4);
      _takeoffManagerTablePage.EditTakeoffElementCount(_takeoffItemDataProvided.Count, 3);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    [Then(@"the aggregated value should update at the Takeoff Item level")]
    [Then(@"the aggregated value should update at the Takeoff Item level, displaying both an undo icon and an asterisk symbol \(\*\)")]
    public void ThenTheAggregatedValueShouldUpdateAtTheTakeoffItemLevelDisplayingBothAnUndoIconAndAnAsteriskSymbol()
    {
      decimal DecimalActualTakeoffItemCountCell = Math.Round(decimal.Parse(ActualValueReturnedFromItemQtyCell), 2);
      decimal DecimalActualTakeoffElementCountCell = Math.Round(decimal.Parse(ActualValueReturnedFromElementQtyCell), 2);
      _waitHelper.PowerNap("xlarge");
      EditedValueReturnedFromElementQtyCell = _takeoffManagerTablePage.GetGridCellValueByIndex("count", 4);

      if (EditedValueReturnedFromElementQtyCell == "undo\r\n*\r\n4.00") // Check if the string starts with "undo\r\n"
      {
        cleanedInput = EditedValueReturnedFromElementQtyCell.Replace("undo\r\n*\r\n", "");
      }
      else if (EditedValueReturnedFromElementQtyCell == "*\r\n4.00")  // Check if the string starts with "*\r\n"
      {
        cleanedInput = EditedValueReturnedFromElementQtyCell.Replace("*\r\n", "");
      }
      else
      {
        cleanedInput = EditedValueReturnedFromElementQtyCell; // Default case if no replacement is needed
      }

      cleanedInput = cleanedInput.Trim();

      decimal DecimalEditedTakeoffElementCountCell = Math.Round(decimal.Parse(cleanedInput), 2);

      Assert.Equal((DecimalActualTakeoffItemCountCell + DecimalEditedTakeoffElementCountCell - DecimalActualTakeoffElementCountCell).ToString(), _takeoffManagerTablePage.ReturnTakeoffItemQuantityCountCell());
      Assert.Contains("undo\r\n*\r\n4.00", EditedValueReturnedFromElementQtyCell.ToString());
    }

    [When(@"clicks the undo icon")]
    public void WhenClicksTheUndoIcon()
    {
      _takeoffManagerTablePage.ClickRestoreIcon();
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    [Then(@"the aggregated value should revert to the original value")]
    public void ThenTheAggregatedValueShouldRevertToTheOriginalValue()
    {
      _waitHelper.PowerNap("xlarge");
      decimal DecimalActualTakeoffElementCountCell = Math.Round(decimal.Parse(ActualValueReturnedFromElementQtyCell), 2);
      UndoValueReturnedFromElementQtyCell = _takeoffManagerTablePage.GetGridCellValueByIndex("count", 4);
      Assert.Equal(DecimalActualTakeoffElementCountCell.ToString(), UndoValueReturnedFromElementQtyCell);
    }
  }
}
