using hcui_e2e.Pages.AssemblyBuilder;
using hcui_e2e.TestData;
using hcui_e2e.TestData.AssemblyLibrary;
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Pages;
using MEP.automation.graphicalTakeoff.TestData.DrawingData;
using Newtonsoft.Json;
using System.Collections.Generic;
using System.IO;

namespace hcui_e2e.Helpers.AssemblyBuilder
{
  public class AssemblyBuilderHelper : BasePageModel
  {
    private AssemblyBuilderPage _assemblyBuilderPage;
    private Spinners _spinner;
    private WaitHelper _waitHelper;
    private WebDriverManager _webDriverManager;
    private EstimateLineItemData _companyValueItem = JsonConvert.DeserializeObject<List<EstimateLineItemData>>(File.ReadAllText(@"TestData/ContentSearch.json"))[43];
    private List<AssemblyLibraryData> _assemblyData = JsonConvert.DeserializeObject<List<AssemblyLibraryData>>
      (File.ReadAllText(@"TestData/AssemblyLibrary/AssemblyLibraryData.json"));

    public AssemblyBuilderHelper(AssemblyBuilderPage assemblybuilderpage, Spinners spinner, WaitHelper waitHelper,
      WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _assemblyBuilderPage = assemblybuilderpage;
      _spinner = spinner;
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
    }

    public void AddAssemblyName(string assemblyName)
    {
      _assemblyBuilderPage.InsertAssemblyName(assemblyName);
    }

    public void AddItem(string itemName)
    {
      _assemblyBuilderPage.SearchItem(itemName);
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.SelectItemByCatalogNumber(_assemblyData[1].catalogNumber);
      _assemblyBuilderPage.ClickAddItem();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void AddItemCompanyValues(string itemName)
    {
      _assemblyBuilderPage.SearchItem(itemName);
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.SelectItemByCatalogNumber(_companyValueItem.CatalogNumber);
      _assemblyBuilderPage.ClickAddItem();
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void AddItemToTakeoff(string itemName, int index, int indexForX = 99)
    {
      _assemblyBuilderPage.SearchItemByIndex(itemName, index);
      _spinner.WaitForTinyBlueSpinnerToBeVisible();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.SelectItemByCatalogNumber(_assemblyData[1].catalogNumber);
      _assemblyBuilderPage.ClickAddItemByIndex(index);
      _spinner.WaitForWhiteBlueSpinnerToBeVisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      if (indexForX != 99)
      {
        _assemblyBuilderPage.ClickXButton(indexForX);
      }
      else
      {
        _assemblyBuilderPage.ClickXButton(index);
      }
    }

    public void CancelCreateAssembly()
    {
      _assemblyBuilderPage.InsertAssemblyName(_assemblyData[0].assemblyName);
      _assemblyBuilderPage.ClickCloseAssembly();
      _assemblyBuilderPage.ClickLeaveButton();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void ChangeBase(int indexOfItemToChange, string newBase, int index)
    {
      _assemblyBuilderPage.ClickBase(indexOfItemToChange);
      _assemblyBuilderPage.ClickBaseDropDown(index);
      switch (newBase)
      {
        case "Count":
          _assemblyBuilderPage.ClickBaseValue(0);
          break;

        case "Length":
          _assemblyBuilderPage.ClickBaseValue(1);
          break;

        case "Absolute":
          _assemblyBuilderPage.ClickBaseValue(2);
          break;

        default:
          _assemblyBuilderPage.ClickBaseValue(0);
          break;
      }
    }

    public void ChangeHowMany(string newHowMany)
    {
      _assemblyBuilderPage.ClickHowManyInput();
      _assemblyBuilderPage.ClearHowManyfield();
      _assemblyBuilderPage.InsertNewHowMany(newHowMany);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void ChangeHowOften(int index, string newHowOften)
    {
      _assemblyBuilderPage.ClickHowOftenInput(index);
      _assemblyBuilderPage.ClearHowOftenfield();
      _assemblyBuilderPage.InsertNewHowOften(index, newHowOften);
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CloseAssembly()
    {
      _assemblyBuilderPage.ClickCloseAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void CloseAssemblyDialog()
    {
      _assemblyBuilderPage.InsertAssemblyName(_assemblyData[0].assemblyName);
      _assemblyBuilderPage.ClickCloseAssembly();
      _assemblyBuilderPage.ClickCloseDialogAssemblyButton();
    }

    public void DeleteItem()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _assemblyBuilderPage.ClickAssemblyItem();
      _assemblyBuilderPage.ClickDeleteItemButton();
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
    }

    public void EditAssemblyName(string assemblyNameEdited)
    {
      _assemblyBuilderPage.ClearAssemblyName();
      _assemblyBuilderPage.InsertAssemblyName(assemblyNameEdited);
    }

    public void SaveAssembly1()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");
      _assemblyBuilderPage.ClickSaveAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void SaveAssembly()
    {
      _spinner.WaitForWhiteBlueSpinnerToBeInvisible();
      _waitHelper.PowerNap("large");

      TrySaveAssembly();

      // Check if the "Close" modal appears due to a misclick and handle it

      HandleCloseModalIfVisible();
    }

    public void HandleCloseModalIfVisible()
    {
      if (_assemblyBuilderPage.IsClosePanelContainerVisible())
      {
        _assemblyBuilderPage.ClickStayButton();
        TrySaveAssembly();
      }
    }

    public void TrySaveAssembly()
    {
      _assemblyBuilderPage.ClickSaveAssembly();
      _spinner.WaitForTinyBlueSpinnerToBeInvisible();
    }

    public void StayOnAssembly()
    {
      _assemblyBuilderPage.InsertAssemblyName(_assemblyData[0].assemblyName);
      _assemblyBuilderPage.ClickCloseAssembly();
      _assemblyBuilderPage.ClickStayButton();
    }
  }
}
