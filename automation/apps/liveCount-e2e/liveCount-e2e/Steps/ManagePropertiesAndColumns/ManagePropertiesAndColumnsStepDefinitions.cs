using liveCount_e2e.Pages.Models;
using MEP.automation.core.Helpers;
using MEP.automation.quantityTakeoff.Pages;
using TechTalk.SpecFlow;
using Xunit;
using Newtonsoft.Json;
using System.IO;
using liveCount_e2e.TestData.TakeoffManager.ManagePropertiesAndColumn;
using vnui_e2e.TestData.TakeoffManagerGridColumns;
using MEP.automation.core.Pages;
using liveCount_e2e.TestData.Models;

namespace liveCount_e2e.Steps.ManagePropertiesAndColumns
{
  [Binding]
  public class ManagePropertiesAndColumnsStepDefinitions
  {
    private ModelsPage _modelsPage;
    private WaitHelper _waitHelper;
    private TakeoffManagerTablePage _takeoffManagerTablePage;
    private TakeoffManagerGridColumnNames _takeoffManagerGridColumnNames = JsonConvert.DeserializeObject<TakeoffManagerGridColumnNames>(File.ReadAllText(@"TestData/TakeoffManager/TakeoffManagerGridColumns/TakeoffManagerGridColumnNames.json"));
    private ManagePropertiesAndColumn _managePropertiesAndColumn = JsonConvert.DeserializeObject<ManagePropertiesAndColumn>(File.ReadAllText(@"TestData/TakeoffManager/ManagePropertiesAndColumn/ManagePropertiesAndColumn.json"));
    private ActionsHelper _actionsHelper;
    private Spinners _spinners;
    private TakeoffManagerGrid _takeoffManagerGrid = JsonConvert.DeserializeObject<TakeoffManagerGrid>(File.ReadAllText(@"TestData/Models/TakeoffManagerGrid.json"));
    string actualText;
    public ManagePropertiesAndColumnsStepDefinitions(ModelsPage modelsPage, WaitHelper waitHelper,
      TakeoffManagerTablePage takeoffManagerTablePage, ActionsHelper actionsHelper, Spinners spinners)
    {
      _modelsPage = modelsPage;
      _waitHelper = waitHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
      _actionsHelper = actionsHelper;
      _spinners = spinners;
    }

    [When(@"the estimator navigates to the manage properties and columns modal")]
    public void WhenTheEstimatorNavigatesToTheManagePropertiesAndColumnsModal()
    {
      _modelsPage.ClickOnFirstModelThumbnail();
      //_waitHelper.PowerNap("xlarge");
      _actionsHelper.RefreshPage();
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.ClickManagePropertyAndColumnOptionsButton();
    }

    [Then(@"the default active columns should be displayed in the manage properties and columns modal")]
    public void ThenTheDefaultActiveColumnsShouldBeDisplayedInTheManagePropertiesAndColumnsModal()
    {
      Assert.Equal(_managePropertiesAndColumn.DefaultActiveItems, _takeoffManagerTablePage.ReturnActivePropertiesAndColumnsList());
    }

    [Then(@"the same default columns excluding Product Name should be visible in the takeoff grid")]
    public void ThenTheSameDefaultColumnsExcludingProductNameShouldBeVisibleInTheTakeoffGrid()
    {
      _takeoffManagerTablePage.ClickManagePropertiesAndColumnsCancelButton();
      Assert.Equal(_takeoffManagerGridColumnNames.TakeoffManagerGridColumnHeaders, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

    [When(@"the estimator clicks the Hide column checkbox for a specific column")]
    public void WhenTheEstimatorClicksTheHideColumnCheckboxForASpecificColumn()
    {
      _takeoffManagerTablePage.ClickManagePropertiesAndColumnsHideButton();
      _takeoffManagerTablePage.ClickManagePropertiesAndColumnsApplyButton();
    }

    [Then(@"the column should no longer be visible in the takeoff grid")]
    public void ThenTheColumnShouldNoLongerBeVisibleInTheTakeoffGrid()
    {
      Assert.Equal(_takeoffManagerGridColumnNames.ActiveColumnsAfterHiding, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

    [When(@"the estimator moves properties from inactive to active list")]
    public void WhenTheEstimatorMovesPropertiesFromInactiveToActiveList()
    {
      actualText = _takeoffManagerTablePage.ReturnInactivePropertiesAndColumnsList(0);
      _takeoffManagerTablePage.clickManagePropertiesAndColumnsPlusIcon(0);
      _takeoffManagerTablePage.ClickManagePropertiesAndColumnsApplyButton();
    }

    [Then(@"newly added property should be visible in takeoff grid")]
    public void ThenNewlyAddedPropertyShouldBeVisibleInTakeoffGrid()
    {
      Assert.Contains(actualText, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

    [Then(@"inactive properties should be displayed in the manage properties and columns modal")]
    public void ThenInactivePropertiesShouldBeDisplayedInTheManagePropertiesAndColumnsModal()
    {
      Assert.Equal(_managePropertiesAndColumn.InActiveItems, _takeoffManagerTablePage.ReturnInactivePropertiesAndColumnsList(0));
    }

    [Given(@"the estimator adds properties from inactive to active list")]
    public void GivenTheEstimatorAddsPropertiesFromInactiveToActiveList()
    {
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.ClickManagePropertyAndColumnOptionsButton();
      string actualText = _takeoffManagerTablePage.ReturnInactivePropertiesAndColumnsList(0);
      _takeoffManagerTablePage.clickManagePropertiesAndColumnsPlusIcon(0);
      _takeoffManagerTablePage.ClickManagePropertiesAndColumnsApplyButton();
    }

    [When(@"the estimator removes add properties in property structure field")]
    public void WhenTheEstimatorRemovesAddPropertiesInPropertyStructureField()
    {
      _takeoffManagerTablePage.ClickDefineTakeoffButton();
      _takeoffManagerTablePage.SelectProperties("ProfileName");
      _takeoffManagerTablePage.ClickClearChipButton(0);
      _takeoffManagerTablePage.ClickApplyChangesButton();
    }

    [Then(@"takeoff items are generated for the given model based on the selected property structure")]
    public void ThenTakeoffItemsAreGeneratedForTheGivenModelBasedOnTheSelectedPropertyStructure()
    {
      _takeoffManagerTablePage.ClickExpandCollapseIcon(0);
      _spinners.WaitForWhiteBlueSpinnerToBeVisible();
      _spinners.WaitForWhiteBlueSpinnerToBeInvisible();
      //_waitHelper.PowerNap("xlarge");
      _takeoffManagerTablePage.ClickTakeoffItemDescriptionCellByIndex(0);
      string itemDescription = _takeoffManagerTablePage.ReturnItemDescriptionWhenthatTakeoffItemRowIsInEditMode();
      Assert.Equal(_takeoffManagerGrid.DefineTakeoffItemDescription, itemDescription);
    }
  }
}
