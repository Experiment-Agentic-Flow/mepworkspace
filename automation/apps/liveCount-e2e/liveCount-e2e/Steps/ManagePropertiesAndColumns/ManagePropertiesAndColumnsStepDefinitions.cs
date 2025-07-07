using liveCount_e2e.Pages.Models;
using MEP.automation.core.Helpers;
using MEP.automation.quantityTakeoff.Pages;
using TechTalk.SpecFlow;
using Xunit;
using Newtonsoft.Json;
using System.IO;
using liveCount_e2e.TestData.TakeoffManager.ManagePropertiesAndColumn;
using vnui_e2e.TestData.TakeoffManagerGridColumns;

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

    public ManagePropertiesAndColumnsStepDefinitions(ModelsPage modelsPage, WaitHelper waitHelper,
      TakeoffManagerTablePage takeoffManagerTablePage)
    {
      _modelsPage = modelsPage;
      _waitHelper = waitHelper;
      _takeoffManagerTablePage = takeoffManagerTablePage;
    }

    [When(@"the estimator navigates to the manage properties and columns modal")]
    public void WhenTheEstimatorNavigatesToTheManagePropertiesAndColumnsModal()
    {
      _modelsPage.ClickOnFirstModelThumbnail();
      _waitHelper.PowerNap("xlarge");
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
    [Then(@"the estimator adds a new column from the inactive list to the takeoff grid")]
    public void ThenTheEstimatorAddsANewColumnFromTheInactiveListToTheTakeoffGrid()
    {
      string actualText = _takeoffManagerTablePage.ReturnInactivePropertiesAndColumnsList(0);
      _takeoffManagerTablePage.clickManagePropertiesAndColumnsPlusIcon(0);
      _takeoffManagerTablePage.ClickManagePropertiesAndColumnsApplyButton();
      Assert.Contains(actualText, _takeoffManagerTablePage.ReturnListOfColumnHeaderNames());
    }

  }
}
