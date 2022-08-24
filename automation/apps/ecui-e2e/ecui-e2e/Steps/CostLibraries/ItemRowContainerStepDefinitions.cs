using ecui_e2e.Helper.CostLibraries;
using ecui_e2e.Pages.Common;
using ecui_e2e.Pages.CostLibraries;
using MEP.automation.core.Helper;
using Newtonsoft.Json;
using Shouldly;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace ecui_e2e.Steps.CostLibraries
{
  [Binding]
  public class ItemRowContainerStepDefinitions
  {
    private CostLibrariesHelper _costLibrariesHelper;
    private LibraryHeaderPage _libraryHeaderPage;
    private ItemsPage _itemsPage;
    private SnackbarPage _snackbarPage;
    private ActionsHelper _actionsHelper;
    private dynamic _snackbarText = JsonConvert.DeserializeObject<dynamic>(File.ReadAllText(@"TestData/Common/SnackbarText.json"));

    public ItemRowContainerStepDefinitions(CostLibrariesHelper costLibrariesHelper, ActionsHelper actionsHelper, LibraryHeaderPage libraryHeaderPage, ItemsPage itemsPage, SnackbarPage snackbarPage)
    {
      _costLibrariesHelper = costLibrariesHelper;
      _actionsHelper = actionsHelper;
      _libraryHeaderPage = libraryHeaderPage;
      _itemsPage = itemsPage;
      _snackbarPage = snackbarPage;
     // _snackbarText = JsonConvert.DeserializeObject<dynamic>(File.ReadAllText(@"TestData/Common/SnackbarText.json"));
    }

    [Given(@"the user has navigated to the cost library items page")]
    public void GivenTheUserHasNavigatedToTheCostLibraryItemsPage()
    {
      _costLibrariesHelper.OpenAUserDefinedCostLibrary();
      if (!_libraryHeaderPage.IsItemsRadioButtonSelected())
      {
        _libraryHeaderPage.ClickItemsRadioButton();
      }
    }

    [When(@"the user clicks the \+Add button")]
    public void WhenTheUserClicksTheAddButton()
    {
      _itemsPage.ClickAddButton();
    }

    [When(@"types in the item code")]
    public void WhenTypesInTheItemCode()
    {
      _itemsPage.EnterItemCodeForUndefinedRow();
    }

    [When(@"hits the tab key")]
    public void WhenHitsTheTabKey()
    {
      _actionsHelper.HitTabKey();
    }

    [Then(@"the snackbar should appear with a success message on it")]
    public void ThenTheSnackbarShouldAppearWithASuccessMessageOnIt()
    {
      string expectedMsg = _snackbarText.costLibraryItems["Add"];
      Assert.Equal(expectedMsg, _snackbarPage.GetSnackbarText());
    }

    [Given(@"at least one cost library item exists")]
    public void GivenAtLeastOneCostLibraryItemExists()
    {
      throw new PendingStepException();
    }

    [Given(@"that item's row is in expanded state")]
    public void GivenThatItemsRowIsInExpandedState()
    {
      throw new PendingStepException();
    }

    [When(@"the user types in the item description")]
    public void WhenTheUserTypesInTheItemDescription()
    {
      throw new PendingStepException();
    }

    [When(@"selects a unit")]
    public void WhenSelectsAUnit()
    {
      throw new PendingStepException();
    }

    [When(@"selects a formula")]
    public void WhenSelectsAFormula()
    {
      throw new PendingStepException();
    }

    [When(@"ticks the taxable box")]
    public void WhenTicksTheTaxableBox()
    {
      throw new PendingStepException();
    }

    [When(@"selects a cost type")]
    public void WhenSelectsACostType()
    {
      throw new PendingStepException();
    }

    [When(@"enters the cost information")]
    public void WhenEntersTheCostInformation()
    {
      throw new PendingStepException();
    }

    [When(@"assigns a WBS")]
    public void WhenAssignsAWBS()
    {
      throw new PendingStepException();
    }

    [When(@"puts a memo in")]
    public void WhenPutsAMemoIn()
    {
      throw new PendingStepException();
    }

    [When(@"adds a new item image")]
    public void WhenAddsANewItemImage()
    {
      throw new PendingStepException();
    }

    [When(@"refreshes the page")]
    public void WhenRefreshesThePage()
    {
      throw new PendingStepException();
    }

    [Then(@"the modifications must be saved")]
    public void ThenTheModificationsMustBeSaved()
    {
      throw new PendingStepException();
    }

    [When(@"the user clicks the more button")]
    public void WhenTheUserClicksTheMoreButton()
    {
      throw new PendingStepException();
    }

    [When(@"selects duplicate option from the more menu")]
    public void WhenSelectsDuplicateOptionFromTheMoreMenu()
    {
      throw new PendingStepException();
    }

    [Then(@"the item should be duplicated")]
    public void ThenTheItemShouldBeDuplicated()
    {
      throw new PendingStepException();
    }

    [When(@"selects delete option from the more menu")]
    public void WhenSelectsDeleteOptionFromTheMoreMenu()
    {
      throw new PendingStepException();
    }

    [Then(@"the item should be deleted")]
    public void ThenTheItemShouldBeDeleted()
    {
      throw new PendingStepException();
    }

    [Then(@"a snackbar with an undo button should appear")]
    public void ThenASnackbarWithAnUndoButtonShouldAppear()
    {
      throw new PendingStepException();
    }

    [When(@"the user deletes a cost library item")]
    public void WhenTheUserDeletesACostLibraryItem()
    {
      throw new PendingStepException();
    }

    [When(@"hits the undo button on the snackbar")]
    public void WhenHitsTheUndoButtonOnTheSnackbar()
    {
      throw new PendingStepException();
    }

    [Then(@"the item should be restored")]
    public void ThenTheItemShouldBeRestored()
    {
      throw new PendingStepException();
    }
  }
}
