using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Helpers.AuditTrail
{
  public class AuditTrailHelper
  {
    private AssertHelper.AssertHelper _assertHelper;
    private AuditTrailPage _auditTrailPage;
    private ContentSearchPage _contentSearchPage;
    private ProjectHelper _projectHelper;
    private ScenarioContext _scenarioContext;
    private string _scenarioRegionIndustry;
    private Spinners _spinner;
    private WaitHelper _waitHelper;

    public AuditTrailHelper(AuditTrailPage auditTrailPage, ContentSearchPage contentSearchPage, Spinners spinner, WaitHelper waitHelper, AssertHelper.AssertHelper assertHelper, ScenarioContext scenarioContext, ProjectHelper projectHelper)
    {
      _auditTrailPage = auditTrailPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _assertHelper = assertHelper;
      _scenarioContext = scenarioContext;
      _scenarioRegionIndustry = _scenarioContext.ScenarioInfo.Arguments.Cast<DictionaryEntry>().FirstOrDefault().Value.ToString();
      _projectHelper = projectHelper;
    }

    public void ClickAuditTrailAndWait()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _contentSearchPage.ClickColumnPicker();
      _contentSearchPage.ClickColumnPicker();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void ClickDuplicateButtonInAuditTrailForGraphical(int index)
    {
      _auditTrailPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.ClickDuplicateButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _auditTrailPage.IsDuplicateItemPanelDisplayed();
    }

    public void MultiDuplicateSelectedItemsInAuditTrail(int noofLineItems)
    {
      _waitHelper.PowerNap("large");
      _auditTrailPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.ClickOnMultipleLineItem(noofLineItems);
      _auditTrailPage.ClickDuplicateButton();
      _auditTrailPage.WaitForDuplicateButtonToBeClickableAndVisible();
      _waitHelper.PowerNap("large");
      _auditTrailPage.ClickMultipleDuplicateButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
    }

    public void MultiDuplicateSelectedItemsInAuditWithNewWBS(int noofLineItems, string data, bool graphical = false)
    {
      if (graphical)
        _auditTrailPage.ClickAuditTrailLink();
      _auditTrailPage.ClickOnMultipleLineItem(noofLineItems);
      _auditTrailPage.ClickDuplicateButton();
      _auditTrailPage.EnterNameForNewWbsTag(data);
      _auditTrailPage.WaitForDuplicateButtonToBeClickableAndVisible();
      _auditTrailPage.ClickMultipleDuplicateButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
    }
    public void MultiDuplicateByFilteringDrawing()
    {
      _auditTrailPage.ClickAuditTrailLink();
      _auditTrailPage.ClickOnMultiDuplicateAllItems();
      _auditTrailPage.ClickDuplicateButton();
      _auditTrailPage.ClickDrawingOpenDropDown();
      _auditTrailPage.EnterDrawingName("SinglePage");
      _auditTrailPage.WaitForDuplicateButtonToBeClickableAndVisible();
      _auditTrailPage.ClickMultipleDuplicateButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
    }
    public void MultiDuplicateByFilteringWBS(string wbs)
    {
      _auditTrailPage.ClickAuditTrailLink();
      _auditTrailPage.ClickOnMultiDuplicateAllItems();
      _auditTrailPage.ClickDuplicateButton();
      _auditTrailPage.FilterWBS(wbs);
      _auditTrailPage.WaitForDuplicateButtonToBeClickableAndVisible();
      _auditTrailPage.ClickMultipleDuplicateButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
    }
    public void CommonStepsToVerifyTheScaleChangeInAuditTrailGrid(string contentType, EstimateLineItemData estimateLineItemDataList)
    {
      switch (contentType)
      {
        case "count based Custom Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "length based Custom Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "count based Trade Service Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "length based Trade Service Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "count only Assembly Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "length only Assembly Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "length and count based Assembly Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "count based Item Library Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "length based Item Library Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "count based Favorites Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;

        case "length based Favorites Item":
          VerifyRowInTheAuditTrailGrid(estimateLineItemDataList);
          break;
      }
    }

    public void DeleteItemsFromAuditTrail(int noofLineItems)
    {
      _auditTrailPage.ClickOnMultipleLineItem(noofLineItems);
      _auditTrailPage.WaitForDeleteIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnDeleteIcon();
      _auditTrailPage.ClickOnModalDialogDeleteButton();
      _spinner.WaitForBigBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForGreenToastMessageToBeInVisible();
      _auditTrailPage.WaitForNoDataTextToBeVisible();
    }

    public void DuplicateItem()
    {
      _auditTrailPage.ClickDuplicateTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("xlarge");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.IsGreenToastDisplayed();
    }

    public void EditCountAndLengthQuantityFromAuditTrail(string countQuantity, string lengthQuantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnCountQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.ClickOnLengthQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterCountInCountQuantityTextbox(countQuantity);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterLengthInCountQuantityTextbox(lengthQuantity);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditCountQuantityFromAuditTrail(string quantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnCountQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterCountInCountQuantityTextbox(quantity);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditLengthQuantityFromAuditTrail(string quantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnLengthQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterLengthInCountQuantityTextbox(quantity);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditWbsFromAuditTrail(string newWbs)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.SelectWbs(newWbs);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void NavigateToAuditTrailAndWait()
    {
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
    }

    public void SelectAnAssemblyToEdit(int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForEditAssemblyIconToBeClickableAndVisible();
      _auditTrailPage.ClickEditAssemblyIcon();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void SelectAnItemToReplace(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForReplaceIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnReplaceIcon();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void VerifyMultipleDuplicateRows(List<EstimateLineItemData> auditTrailDataList)
    {
      for (int index = 0; index < auditTrailDataList.Count; index++)
      {
        bool shouldScroll = (index == 0);
        _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, auditTrailDataList[index], index, scrollRequired: shouldScroll);
      }
    }

    public void VerifyRowInTheAuditTrailGrid(EstimateLineItemData estimateLineItemDataList)
    {
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assertHelper.AssertHelper_AuditTrailGrid(_scenarioRegionIndustry, estimateLineItemDataList, 0);
      _projectHelper.DeleteAllProjects();
    }
  }
}
