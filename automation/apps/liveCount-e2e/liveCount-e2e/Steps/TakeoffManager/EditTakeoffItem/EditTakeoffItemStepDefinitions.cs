using liveCount_e2e.Helper;
using MEP.automation.core;
using MEP.automation.core.Configuration;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.quantityTakeoff.Configs;
using MEP.automation.quantityTakeoff.Helper;
using MEP.automation.quantityTakeoff.Models;
using MEP.automation.quantityTakeoff.Pages;
using OpenQA.Selenium;
using System;
using System.Threading;
using TechTalk.SpecFlow;
using Xunit;
using Xunit.Sdk;

namespace liveCount_e2e.Steps.TakeoffManager.EditTakeoffItem
{
  [Binding]
  public class EditTakeoffItemStepDefinitions
  {
    private static Guid id = Guid.NewGuid();
    private Spinners _spinners;
    private TakeoffItemDto _takeoffItemDataProvided;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffManagerTableHelper _takeoffManagerTableHelper;
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private string TakeoffItemDescription = "VicoNext " + id;

    public EditTakeoffItemStepDefinitions(
      WebDriverManager webDriverManager,
      TakeoffManagerTablePage takeoffManagerTablePage,
      TakeoffManagerTableHelper takeoffManagerTableHelper,
      TakeoffItemDto takeoffItemDataProvided,
      Spinners spinners,
      WaitHelper waitHelper)
    {
      _webDriverManager = webDriverManager;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _takeoffManagerTableHelper = takeoffManagerTableHelper;
      _takeoffItemDataProvided = takeoffItemDataProvided;
      _spinners = spinners;
      _waitHelper = waitHelper;
    }

    [Then(@"the Count quantity cell cannot be manually edited")]
    public void ThenTheCountQuantityCellCannotBeManuallyEdited()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      Assert.False(_takeoffManagerTablePage.IsTextInputGridCellEnabled(Quantity.count.ToString(), 0));
    }

    [Then(@"the entered value should be displayed in the takeoff manager")]
    public void ThenTheEnteredValueShouldBeDisplayedInTheTakeoffManager()
    {
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      string actualQuantityGridCellValue = _takeoffManagerTablePage.GetGridCellValueByIndex(Quantity.width.ToString(), 0);
      Assert.Equal("1", actualQuantityGridCellValue);
    }

    [Then(@"the estimator shouldn't be able to change the Item Type in the Takeoff Manager Table")]
    public void ThenTheEstimatorShouldntBeAbleToChangeTheItemTypeInTheTakeoffManagerTable()
    {
      _takeoffManagerTablePage.ClickItemTypeDropDownCellByIndex(0);
      Assert.False(_takeoffManagerTablePage.IsActiveItemTypeCellEnabled());
    }

    [Then(@"the updated description should be displayed in the takeoff manager")]
    public void ThenTheUpdatedDescriptionShouldBeDisplayedInTheTakeoffManager()
    {
      Assert.Equal(_takeoffItemDataProvided.Description, _takeoffManagerTablePage.ReturnItemDescriptionWhenthatTakeoffItemRowIsInEditMode());
    }

    [When(@"presses the tab key")]
    public void WhenPressesTheTabKey()
    {
      _waitHelper.PowerNap("large");
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab);
    }

    [When(@"the estimator clicks the Count quantity cell that is linked to an annotation on the drawing")]
    public void WhenTheEstimatorClicksTheCountQuantityCellThatIsLinkedToAnAnnotationOnTheDrawing()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _takeoffManagerTablePage.ClickGridCellByIndex(Quantity.count.ToString(), 0);
    }

    [When(@"the estimator enters a value into the Width quantity cell of the recently added takeoff item")]
    public void WhenTheEstimatorEntersAValueIntoTheWidthQuantityCellOfTheRecentlyAddedTakeoffItem()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _takeoffManagerTablePage.ClickGridCellByIndex(Quantity.width.ToString(), 0);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys("1");
    }

    [When(@"the estimator modifies the description of the recently added takeoff item")]
    public void WhenTheEstimatorModifiesTheDescriptionOfTheRecentlyAddedTakeoffItem()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _takeoffItemDataProvided.Description = TakeoffItemDescription;
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.EditTakeoffItemDescription(_takeoffItemDataProvided.Description, 0);
    }
  }
}
