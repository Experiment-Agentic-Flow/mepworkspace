using hcui_e2e.Pages.ContentSearch;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Helper.Content
{
  public class ContentSearchHelper
  {
    private WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;
    private ContentSearchPage _contentSearchPage;
    private ScenarioContext _scenarioContext;

    public ContentSearchHelper(WebDriverManager webDriverManager, WaitHelper waitHelper, ScenarioContext scenarioContext)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = waitHelper;
      _contentSearchPage = new ContentSearchPage(_webDriverManager);
      _scenarioContext = scenarioContext;
    }

    public void SearchForContent(string contentSource, string catalogNumber)
    {
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/search");
      _contentSearchPage.ClickContentSourcesDropdownArrow();
      _contentSearchPage.SelectContentSource(contentSource);
      _contentSearchPage.EnterDataInContentSourceSearchTextbox(catalogNumber);
      _contentSearchPage.ClickSearchButton();
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
    }

    public void SearchContent(string scenarioRegionIndustry, string contentSearchData, bool searchAssembly = false)
    {
      Content naMechContent = JsonConvert.DeserializeObject<List<Content>>(contentSearchData)[0];
      Content naElecContent = JsonConvert.DeserializeObject<List<Content>>(contentSearchData)[1];
      Content ukContent = JsonConvert.DeserializeObject<List<Content>>(contentSearchData)[2];
      Content chContent = JsonConvert.DeserializeObject<List<Content>>(contentSearchData)[3];
      Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(contentSearchData)[4];

      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickLibraryLink();
      _waitHelper.WaitUntilUrlContains("estimate-takeoff/search");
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
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
    }

    public void TakeoffContent(string quantity, bool takeoffAssembly = false)
    {
      CommonStepsForTakeoffContent(quantity, takeoffAssembly);
      _contentSearchPage.ClickCommitButton();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.ClickColumnPicker();
      _contentSearchPage.ClickColumnPicker();
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
    }

    public bool WaitForRowToBeVisible()
    {
            
      bool rowFound = false;

      do
      {  
        try
        {
          _contentSearchPage.WaitFortoprow();
          rowFound = true;
           break;
        }
        catch (System.Exception)
        {
          break;
        }
      }
      while (rowFound == false);

      return rowFound;    
    }

    public void CancelTakeoffContent(string quantity, bool takeoffAssembly = false)
    {
      CommonStepsForTakeoffContent(quantity, takeoffAssembly);
      _contentSearchPage.ClickCancelButton();
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
      _contentSearchPage.ClickAuditTrailLink();
      _waitHelper.WaitUntilUrlContains("audit-trail");
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
    }

    private void CommonStepsForTakeoffContent(string quantity, bool takeoffAssembly = false)
    {
      Content naElecAssembliesContent = JsonConvert.DeserializeObject<List<Content>>(File.ReadAllText(@"TestData/ContentSearch.json"))[4];

      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
      _contentSearchPage.ClickFirstDataRow();
      _contentSearchPage.ClickTakeoffButton();
      _contentSearchPage.WaitForSpinnerIconToBeInvisible();
      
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
        
        switch (naElecAssembliesContent.Measure)
        {
          case "C":
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            break;
          case "L":
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
          default:
            _contentSearchPage.EnterDataInCountTextbox(quantity);
            _contentSearchPage.EnterDataInLengthTextbox(quantity);
            break;
        }
      }
    }
  }
}
