using hcui_e2e.Helpers.Content;
using hcui_e2e.Pages.AuditTrail;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.SearchAndReplace;
using hcui_e2e.Pages.Summary;
using hcui_e2e.TestData;
using hcui_e2e.TestData.Summary;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.project.Helper;
using System;
using System.Collections.Generic;
using System.Reflection;
using Xunit;

namespace hcui_e2e.Helpers.Summary
{
  public class SummaryHelper
  {
    private SummaryPage _summaryPage;
    private Spinners _spinner;
    private AssertHelper.AssertHelper _assertHelper;
    private ProjectHelper _projectHelper;
    private WaitHelper _waitHelper;

    private int[] xyCoords = {0, 0, 500, 0};

    public SummaryHelper(SummaryPage summaryPage, Spinners spinners, AssertHelper.AssertHelper assertHelper,
      ProjectHelper projectHelper,WaitHelper waitHelper)
    {
      _summaryPage = summaryPage;
      _spinner = spinners;
      _assertHelper = assertHelper;
      _projectHelper = projectHelper;
      _waitHelper = waitHelper;            
    }

    public void UpdateDiscountMultiplier(string discountMultiplier, int index, bool scroll)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }      
      _summaryPage.ClickDiscountMultiplierTextbox(0);
      _summaryPage.EnterDataInDiscountMultiplierTextbox(discountMultiplier, index);
      _waitHelper.PowerNap("large");
    }

    public void UpdateLabor(string labor, int index, bool scroll)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      _summaryPage.ClickLaborTextbox(0);
      _summaryPage.EnterDataInLaborTextbox(labor, index);
      _waitHelper.PowerNap("large");
    }

    public void UpdateNetPrice(string netPrice, int index, bool scroll)
    {
      if (scroll)
      {
        _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
      }
      _summaryPage.ClickNetPriceTextbox(0);
      _summaryPage.EnterDataInNetPriceTextbox(netPrice, index);
      _waitHelper.PowerNap("large");
    }

    public void CommonStepsToVerifyTheItemDetailsInTheSummaryGrid(string contenttype, List<SummaryGridData> summaryGridDataList)
    {
     // if (_summaryPage.TotalLaborColumnHeaderIsInvisible())
     // {
     //   _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
     // }
      switch (contenttype)
      {
        case "count based Custom Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "length based Custom Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "count based Trade Service Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "length based Trade Service Item":
          _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "count based Item Library Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "length based Item Library Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "count based Favorites Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "length based Favorites Item":
          _summaryPage.MoveSummaryScrollbarToRight(xyCoords);
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "count only Assembly Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "length only Assembly Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;

        case "length and count Assembly Item":
          VerifyMultipleRowsInTheSummaryGrid(summaryGridDataList);
          break;
      }
    }

    public void VerifyMultipleRowsInTheSummaryGrid(List<SummaryGridData> summaryGridDataList)
    {
      _waitHelper.PowerNap("large");
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _summaryPage.WaitForSummaryFooterDataToBeVisible();
      for (int index = 0; index < summaryGridDataList.Count; index++)
      {
        _assertHelper.AssertHelper_SummaryGrid(summaryGridDataList[index], index);
      }
      _projectHelper.DeleteAllProjects();
    }
  }
}
