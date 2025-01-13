using DocumentFormat.OpenXml.Office2010.ExcelAc;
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
using Xunit;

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

    public void DeleteItemFromAuditTrail(int index)
    {
      _auditTrailPage.ClickOnLineItem(index);
      _auditTrailPage.WaitForDeleteIconToBeClickableAndVisible();
      _auditTrailPage.ClickOnDeleteIcon();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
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
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditCountQuantityFromAuditTrail(string quantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnCountQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterCountInCountQuantityTextbox(quantity);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditLengthQuantityFromAuditTrail(string quantity, int index)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.ClickOnLengthQuantity(index);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _auditTrailPage.EnterLengthInCountQuantityTextbox(quantity);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditWbsFromAuditTrail(string newWbs)
    {
      _contentSearchPage.ClickAuditTrailLink();
      _auditTrailPage.WaitForCatalogNumberHeaderToBeVisible();
      _auditTrailPage.SelectWbs(newWbs);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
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

    public void SelectDrawingFromDuplicateAssembly(string drawing)
    {
      _auditTrailPage.WaitForDrawingListDropdownOnDuplaicteToBeVisible();
      _auditTrailPage.ClickDrawingListDropdownOnDuplicate();
      _auditTrailPage.SelectDrawingFromDuplicatePanelList(drawing, 2);
    }

    public void VerifyMultipleDuplicateRowsWithEditedCountAndWbs(List<EstimateLineItemData> auditTrailDataList)
    {
      for (int index = 0; index < auditTrailDataList.Count; index++)
      {
        Assert.Equal(auditTrailDataList[index].ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
        Assert.Equal(auditTrailDataList[index].Area, _auditTrailPage.ReturnTextForArea(index));
        Assert.Equal(auditTrailDataList[index].Drawing, _auditTrailPage.ReturnTextForDrawing(index));
        Assert.Equal(auditTrailDataList[index].Count, _auditTrailPage.ReturnTextForCount(index));
        Assert.Equal(auditTrailDataList[index].Price, _auditTrailPage.ReturnTextForPrice(index));
        Assert.Equal(auditTrailDataList[index].Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
        Assert.Equal(auditTrailDataList[index].TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
        Assert.Equal(auditTrailDataList[index].TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
      }
    }

    public void VerifyMultipleDuplicateRowsWithEditedLengthAndCount(List<EstimateLineItemData> auditTrailDataList)
    {
      for (int index = 0; index < auditTrailDataList.Count; index++)
      {
        Assert.Equal(auditTrailDataList[index].ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
        Assert.Equal(auditTrailDataList[index].Drawing, _auditTrailPage.ReturnTextForDrawing(index));
        Assert.Equal(auditTrailDataList[index].Length, _auditTrailPage.ReturnTextForLength(index));
        Assert.Equal(auditTrailDataList[index].Count, _auditTrailPage.ReturnTextForCount(index));
        Assert.Equal(auditTrailDataList[index].Price, _auditTrailPage.ReturnTextForPrice(index));
        Assert.Equal(auditTrailDataList[index].Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
        Assert.Equal(auditTrailDataList[index].TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
        Assert.Equal(auditTrailDataList[index].TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
      }
    }

    public void VerifyMultipleDuplicateRowsWithEditedLengthAndDrawing(List<EstimateLineItemData> auditTrailDataList)
    {
      for (int index = 0; index < auditTrailDataList.Count; index++)
      {
        Assert.Equal(auditTrailDataList[index].ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
        Assert.Equal(auditTrailDataList[index].Drawing, _auditTrailPage.ReturnTextForDrawing(index));
        Assert.Equal(auditTrailDataList[index].Length, _auditTrailPage.ReturnTextForLength(index));
        Assert.Equal(auditTrailDataList[index].Price, _auditTrailPage.ReturnTextForPrice(index));
        Assert.Equal(auditTrailDataList[index].Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
        Assert.Equal(auditTrailDataList[index].TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
        Assert.Equal(auditTrailDataList[index].TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
      }
    }

    public void VerifyMultipleDuplicateRows(List<EstimateLineItemData> auditTrailDataList, List<string> propertiesToVerify)
    {
      for (int index = 0; index < auditTrailDataList.Count; index++)
      {
        if (propertiesToVerify.Contains("ItemDescription"))
        {
          Assert.Equal(auditTrailDataList[index].ItemDescription, _auditTrailPage.ReturnTextForItemDescription(index));
        }

        if (propertiesToVerify.Contains("Area"))
        {
          Assert.Equal(auditTrailDataList[index].Area, _auditTrailPage.ReturnTextForArea(index));
        }

        if (propertiesToVerify.Contains("Drawing"))
        {
          Assert.Equal(auditTrailDataList[index].Drawing, _auditTrailPage.ReturnTextForDrawing(index));
        }

        if (propertiesToVerify.Contains("Count"))
        {
          Assert.Equal(auditTrailDataList[index].Count, _auditTrailPage.ReturnTextForCount(index));
        }

        if (propertiesToVerify.Contains("Length"))
        {
          Assert.Equal(auditTrailDataList[index].Length, _auditTrailPage.ReturnTextForLength(index));
        }

        if (propertiesToVerify.Contains("Price"))
        {
          Assert.Equal(auditTrailDataList[index].Price, _auditTrailPage.ReturnTextForPrice(index));
        }

        if (propertiesToVerify.Contains("Labor"))
        {
          Assert.Equal(auditTrailDataList[index].Labor, _auditTrailPage.ReturnTextForLaborHrs(index));
        }

        if (propertiesToVerify.Contains("TotalPrice"))
        {
          Assert.Equal(auditTrailDataList[index].TotalPrice, _auditTrailPage.ReturnTextForTotalPrice(index));
        }

        if (propertiesToVerify.Contains("TotalLabor"))
        {
          Assert.Equal(auditTrailDataList[index].TotalLabor, _auditTrailPage.ReturnTextForTotalLaborHrs(index));
        }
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
