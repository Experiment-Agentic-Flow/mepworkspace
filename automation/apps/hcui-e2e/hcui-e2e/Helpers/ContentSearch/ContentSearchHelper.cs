using hcui_e2e.Helpers.WBS;
using hcui_e2e.Pages.ContentSearch;
using hcui_e2e.Pages.CustomAssembly;
using hcui_e2e.TestData;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using static hcui_e2e.Hooks.RegionHooks;

namespace hcui_e2e.Helpers.Content
{
  public class ContentSearchHelper
  {
    private AddAssemblyPage _addAssemblyPage;
    private ContentSearchPage _contentSearchPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WBSHelper _wbsHelper;

    public ContentSearchHelper(
      AddAssemblyPage addAssemblyPage, ContentSearchPage contentSearchPage, Spinners spinner,
      WaitHelper waitHelper, WBSHelper wbsHelper
      )
    {
      _addAssemblyPage = addAssemblyPage;
      _contentSearchPage = contentSearchPage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _wbsHelper = wbsHelper;
    }

    public void SearchForContent(string contentSource, string catalogNumber)
    {
      CommonStepsToSelectContentSourceFromLibrary(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForItemLibrary(string contentSource)
    {
      CommonStepsToSelectContentSourceFromLibrary(contentSource);
      _contentSearchPage.ClickFirstItemListName();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForAssembly(string contentSource, string searchString)
    {
      CommonStepsToSearchForAssemblies(contentSource, searchString);
    }

    public void DrilldownForAssembly()
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      CommonStepsToDrilldownForAssemblies();
    }

    public void SearchForAssemblyFromCustomItem(string contentSource, string searchString)
    {
      _waitHelper.WaitUntilUrlContains("custom-item");
      CommonStepsToSearchForAssemblies(contentSource, searchString);
    }

    public void SearchForFavorites()
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/favorite/favorite-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForFavoritesInGraphical()
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickFavoritesFirstItem();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    //To do : change the references to new SearchContent method
    public void SearchContent(string scenarioRegionIndustry, string contentSearchData, bool searchAssembly = false)
    {
      EstimateLineItemData naMechContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(contentSearchData)[0];
      EstimateLineItemData naElecContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(contentSearchData)[1];
      EstimateLineItemData ukContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(contentSearchData)[2];
      EstimateLineItemData chContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(contentSearchData)[3];
      EstimateLineItemData naElecAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(contentSearchData)[4];

      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
          _contentSearchPage.SelectContentSource(naMechContent.Source);
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(naMechContent.SearchString);
          break;

        case "USElec":
        case "CAElec":
          if (searchAssembly == true)
          {
            _contentSearchPage.SelectContentSource(naElecAssembliesContent.Source);
            _contentSearchPage.EnterDataInContentSourceSearchTextbox(naElecAssembliesContent.AssemblyDescription);
          }
          else
          {
            _contentSearchPage.SelectContentSource(naElecContent.Source);
            _contentSearchPage.EnterDataInContentSourceSearchTextbox(naElecContent.SearchString);
          }
          break;

        case "UKMech":
        case "UKElec":
          _contentSearchPage.SelectContentSource(ukContent.Source);
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(ukContent.CatalogNumber);
          break;

        case "CHMech":
        case "CHElec":
          _contentSearchPage.SelectContentSource(chContent.Source);
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(chContent.CatalogNumber);
          break;

        default:
          break;
      }
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchContent(EstimateLineItemData contentRegion, string scenarioRegionIndustry, bool searchAssembly = false)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();

      switch (scenarioRegionIndustry)
      {
        case "USMech":
        case "CAMech":
          _contentSearchPage.SelectContentSource(contentRegion.Source);
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(contentRegion.SearchString);
          break;

        case "USElec":
        case "CAElec":
          if (searchAssembly == true)
          {
            _contentSearchPage.SelectContentSource(contentRegion.Source);
            _contentSearchPage.EnterDataInContentSourceSearchTextbox(contentRegion.AssemblyDescription);
          }
          else
          {
            _contentSearchPage.SelectContentSource(contentRegion.Source);
            _contentSearchPage.EnterDataInContentSourceSearchTextbox(contentRegion.SearchString);
          }
          break;

        case "UKMech":
        case "UKElec":
          _contentSearchPage.SelectContentSource(contentRegion.Source);
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(contentRegion.CatalogNumber);
          break;

        case "CHMech":
        case "CHElec":
          _contentSearchPage.SelectContentSource(contentRegion.Source);
          _contentSearchPage.EnterDataInContentSourceSearchTextbox(contentRegion.CatalogNumber);
          break;

        default:
          break;
      }
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForAssemblyInGraphicalTakeOff(string contentSource, string searchString)
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      CommonStepsToSearchForAssembliesInGraphicalTakeOff(contentSource, searchString);
    }

    public void CommonStepsToSearchForAssembliesInGraphicalTakeOff(string contentSource, string searchString)
    {
      _contentSearchPage.ClickAssembliesLink();
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickAssemblySourcesDropdownArrow();
      _contentSearchPage.SelectAssemblySource(contentSource);
      _contentSearchPage.EnterDataInAssemblySourceSearchTextbox(searchString);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SearchForLibraryInGraphicalTakeOff(string contentSource, string catalogNumber)
    {
      CommonStepsToSearchForLibrariesInGraphicalTakeOff(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToSearchForLibrariesInGraphicalTakeOff(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("graphical-takeoff");
      _contentSearchPage.ClickLibraryLink();
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void TakeOffAssemblyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalAssembly();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeOffLibraryContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalLibrary();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeOffMyContentInGraphicalTakeOff()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRowForGraphicalMyContent();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    //To do : change the references to new TakeOffContent method
    public void TakeoffContent(string quantity, bool takeoffAssembly = false)
    {
      CommonStepsForTakeoffContent(quantity, takeoffAssembly);
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void TakeoffContent(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      CommonStepsForTakeoffContent(content, quantity, takeoffAssembly, regionIndustry);
      CommonStepsAfterTakeoffAssembly();
    }

    public void MakeCustomAssemblyDescriptionUnique()
    {
      _contentSearchPage.WaitForNotUniqueDescriptionToBeDisplayed();
      _contentSearchPage.AppendCustomToDescription();
    }

    public void TakeoffCustomAssembly(EstimateLineItemData content, string quantity, bool takeoffAssembly = false)
    {
      MakeCustomAssemblyDescriptionUnique();
      CommonStepsToEnterDataInTakeoffPanel(content, quantity, takeoffAssembly);
      CommonStepsAfterTakeoffAssembly();
    }

    //To do : change the references to new CancelTakeoffContent method
    public void CancelTakeoffContent(string quantity, bool takeoffAssembly = false)
    {
      CommonStepsForTakeoffContent(quantity, takeoffAssembly);
      _contentSearchPage.ClickCancelButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CancelTakeoffContent(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      CommonStepsForTakeoffContent(content, quantity, takeoffAssembly, regionIndustry);
      _contentSearchPage.ClickCancelButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    // To do : change the references to new method
    private void CommonStepsForTakeoffContent(string quantity, bool takeoffAssembly = false)
    {
      EstimateLineItemData naElecAssembliesContent = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];

      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();

      if (takeoffAssembly == false)
      {
        _contentSearchPage.EnterDataInQuantityTextbox("0");
        _contentSearchPage.WaitForPriceFieldToBeVisible();
        _contentSearchPage.EnterDataInQuantityTextbox(quantity);
        _contentSearchPage.WaitForPriceFieldToBeVisible();
        //     _contentSearchPage.ClickMeasureTypeSelect();
        //     _contentSearchPage.ClickMeasureTypeSelect();
      }
      else
      {
        _contentSearchPage.WaitForPriceFieldToBeVisible();

        switch (naElecAssembliesContent.MeasureType)
        {
          case "Count Based":
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxDisabled();
            break;

          case "Length Based":
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            _contentSearchPage.IsCountQuantityTextBoxDisabled();
            break;

          default:
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
      if (naElecAssembliesContent.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(naElecAssembliesContent.WorkBreakdown);
      }
    }

    public void CommonStepsForTakeoffContent(EstimateLineItemData content, string quantity, bool takeoffAssembly = false, string regionIndustry = "USElec")
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      if (regionIndustry == RegionIndustry.USMech.ToString() && _contentSearchPage.IsSelectSizeDropDownDisplayed())
      {
        _contentSearchPage.ClickSelectSizeDropdown();
        _contentSearchPage.SelectSize(content.Size);
      }

      if (takeoffAssembly == false)
      {
        _contentSearchPage.EnterDataInQuantityTextbox("0");
        _contentSearchPage.WaitForPriceFieldToBeVisible();
        _contentSearchPage.EnterDataInQuantityTextbox(quantity);
        _contentSearchPage.WaitForPriceFieldToBeVisible();
      }
      else
      {
        _contentSearchPage.WaitForPriceFieldToBeVisible();

        switch (content.MeasureType)
        {
          case "Count Based":
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxDisabled();
            break;

          case "Length Based":
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            _contentSearchPage.IsCountQuantityTextBoxDisabled();
            break;

          default:
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
      if (content.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(content.WorkBreakdown);
      }
    }

    public void CommonStepsToSelectContentSourceFromLibrary(string contentSource)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
    }

    public void CommonStepsToSearchForAssemblies(string contentSource, string searchString)
    {
      _contentSearchPage.ClickAssembliesLink();
      _contentSearchPage.ClickAssemblySourcesDropdownArrow();
      _contentSearchPage.SelectAssemblySource(contentSource);
      _contentSearchPage.EnterDataInAssemblySourceSearchTextbox(searchString);
      _contentSearchPage.ClickSearchButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToDrilldownForAssemblies()
    {
      _contentSearchPage.ClickAssembliesLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/assembly/assemblytakeoff");
      _contentSearchPage.ClickRow1Drilldown();
      _contentSearchPage.ClickRow2Drilldown();
      _contentSearchPage.ClickRow3Drilldown();
      _contentSearchPage.ClickFirstDataRowForAssemblies();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
    }

    public void CommonStepsBeforeTakeoffAssembly()
    {
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _addAssemblyPage.WaitforAssemblyDescriptionToBeVisible();
    }

    public void CommonStepsAfterTakeoffAssembly()
    {
      _contentSearchPage.ClickCommitButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void CommonStepsToEnterDataInTakeoffPanel(EstimateLineItemData content, string quantity, bool takeoffAssembly = false)
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();

      if (takeoffAssembly == false)
      {
        _contentSearchPage.EnterDataInQuantityTextbox("0");
        _contentSearchPage.EnterDataInQuantityTextbox(quantity);
        _contentSearchPage.WaitForPriceFieldToBeVisible();
      }
      else
      {
        _contentSearchPage.WaitForPriceFieldToBeVisible();

        switch (content.MeasureType)
        {
          case "Count Based":
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxDisabled();
            break;

          case "Length Based":
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            _contentSearchPage.IsCountQuantityTextBoxDisabled();
            break;

          default:
            _contentSearchPage.IsCountQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.IsLengthQuantityTextBoxEnabled();
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
      if (content.WorkBreakdown != "")
      {
        _wbsHelper.SetWBSTag(content.WorkBreakdown);
      }
    }

    public void DrilldownForTradeService()
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/library/library-takeoff");
      _contentSearchPage.ClickRow1Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow2Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow3Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _contentSearchPage.ClickRow4Drilldown();
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }
  }
}
