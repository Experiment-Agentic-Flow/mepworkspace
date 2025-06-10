using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using MEP.automation.quantityTakeoff.Configs;
using Xunit.Sdk;

namespace liveCount_e2e.Pages.Models
{
  public class ModelsPage : BasePageModel
  {
    private WaitHelper _waitHelper;

    public ModelsPage(WebDriverManager webDriverManager, WaitHelper waitHelper) : base(webDriverManager)
    {
      _waitHelper = waitHelper;
    }

    #region // By Locators

    private By _byAddModelButton = By.Id("add-models-button");
    private By _byAddModelConfirmButtonInAddModelDialog = By.Id("add-model-confirm");
    private By _byAddModelContinueButton = By.CssSelector("div[class='showPanel'] [id='continue-confirm']");
    private By _byAddModelConfirmButton = By.Id("add-model-confirm");
    private By _byModelFilesAddModelDialog = By.CssSelector("label[class=\"file-item-label\"]");
    private By _byModelNameCell = By.CssSelector("td div[data-test-field=\"name\"]");
    private By _byRootFolderAddModelDialog = By.ClassName("root-folder");
    private By _byItemTypeCheckboxes = By.CssSelector("#item-Types>label");
    private By _byPropertiesSearchTextInput = By.ClassName("dx-texteditor-input");
    private By _byAddTakeoffQuantityContainer = By.Id("addTakeoffQuantityContainer");
    private By _byTakeoffQuantityCheckboxes = By.ClassName("add-takeoff-quantity-label");
    private By _byApplyButton = By.CssSelector("modus-button[color=\"primary\"][class=\"hydrated\"]");
    private By _byTakeoffQuantityTextBox = By.CssSelector("div[class='showPanel'] [class='dx-texteditor-input-container dx-tag-container']");
    private By _byPropertiesMappingDropdown = By.ClassName("propertyListItems-shared");
    private By _byPropertyStructureDropdown = By.CssSelector("div[class='showPanel'] [class='dx-texteditor-input-container dx-tag-container']");
    private By _byPropertyStructureDropdownItems = By.ClassName("propertyListItems-shared");
    private By _bySelectModel = By.CssSelector("div[aria-label='Select row'] span[class='dx-checkbox-icon']");
    private By _byDeleteIcon = By.Id("delete-models-button");
    private By _byModelSubmit = By.Id("modalSubmit");
    private By _byNoModelMessage = By.ClassName("infographic-container");
    private By _byCancelDelete = By.Id("modalCancel");
    private By _ModelsRows = By.ClassName("thumbnail-body");
    private By _byBackButton = By.Id("go-back");
    private By _bySelectPropertiesCheckboxesSelected = By.CssSelector("tr[aria-selected='true'] [data-test-field='name']");
    
    #endregion // By Locators

    #region // Methods

    public void ClickAddModelButton() => ActionsHelper.Click(_byAddModelButton);
    public void ClickBackButton() => ActionsHelper.Click(_byBackButton);

    public void ClickAddModelConfirmButtonInAddModelDialog() => ActionsHelper.Click(_byAddModelConfirmButtonInAddModelDialog);

    public void ClickAddModelContinueButton() => ActionsHelper.Click(_byAddModelContinueButton);

    public void ClickAddModelConfirmButton() => ActionsHelper.Click(_byAddModelConfirmButton);

    public string ReturnModelName(int index) => ActionsHelper.ReturnText(_byModelNameCell, index);

    public void SelectAModelFileFromAddModelDialog(int index) => ActionsHelper.Click(_byModelFilesAddModelDialog, index);

    public void SelectRootFolderAddModelDialog() => ActionsHelper.Click(_byRootFolderAddModelDialog);

    public void WaitForModelNameToBeVisible(string modelName)
    {
      By modelNameCell = By.CssSelector($"td div[data-test-field=\"name\"][title*=\"{modelName}\"]");
      WaitHelper.WaitUntilElementIsVisible(modelNameCell, Times.MINUTE);
    }

    public int GetCountOfItemTypeCheckboxes()
    {
      return ActionsHelper.ReturnCount(_byItemTypeCheckboxes);
    }

    public void SelectOrDeselectAItemTypeCheckboxByValue(ItemType itemType) => ActionsHelper.ClickOnEqualText(_byItemTypeCheckboxes, itemType.ToString());

    public void SelectOrDeselectItemTypeCheckboxByIndex(int index) => ActionsHelper.Click(_byItemTypeCheckboxes, index);

    public void SelectOrDeselectAllItemTypeCheckBoxes()
    {
      int count = GetCountOfItemTypeCheckboxes();
      for (int i = 0; i <= count - 1; i++)
      {
        SelectOrDeselectItemTypeCheckboxByIndex(i);
      }
    }

    public void SelectOrDeselectItemTypesByTheirValues(ItemType[] itemTypes)
    {
      for (int i = 0; i < itemTypes.Length; i++)
      {
        SelectOrDeselectAItemTypeCheckboxByValue(itemTypes[i]);
      }
    }

    /*    public void SelectOrDeselectAPropertyCheckboxByValue(string property)
        {
          ActionsHelper.ClickOnEqualText(_byPropertyCheckboxes, property);
        }*/

    public void SelectOrDeselectAPropertyCheckboxByValue(string property)
    {
      By titleLocator = By.XPath($"//td[@class='read-only-cell' and contains(., '{property}')]");

      if (ActionsHelper.IsElementDisplayed(titleLocator))
      {
        By _byPropertyCheckboxes = By.XPath($"//td[@class='read-only-cell' and div[@title='Volume' or @title='Layer1.Material' or @title='NetVolume' or @title='NetSideArea' or @title='Length' or @title='Assembly Description' or @title='Application' or @title='Area']]/preceding-sibling::td[1]");
        ActionsHelper.Click(_byPropertyCheckboxes);
      }
    }

    public void SearchPropertiesByName(string propertyName)
    {
      ActionsHelper.Click(_byPropertiesSearchTextInput);
      ActionsHelper.Clear(_byPropertiesSearchTextInput);
      ActionsHelper.SendKeys(_byPropertiesSearchTextInput, propertyName);
    }

    public void SelectOrDeselectPropertiesByTheirValues(string[] properties)
    {
      for (int i = 0; i < properties.Length; i++)
      {
        SearchPropertiesByName(properties[i]);
        _waitHelper.PowerNap("large");
        SelectOrDeselectAPropertyCheckboxByValue(properties[i]);
      }
    }

    public void ClickAddTakeoffQuantityContainer() => ActionsHelper.Click(_byAddTakeoffQuantityContainer);

    public void SelectOrDeselectAtakeoffQuantityCheckboxByValue(string takeoffQuantity)
    {
      ActionsHelper.ClickOnEqualText(_byTakeoffQuantityCheckboxes, takeoffQuantity);
    }

    public void SelectOrDeselectTakeoffQuantityByTheirValues(string[] takeoffQuantites)
    {
      ClickAddTakeoffQuantityContainer();
      for (int i = 0; i < takeoffQuantites.Length; i++)
      {
        SelectOrDeselectAtakeoffQuantityCheckboxByValue(takeoffQuantites[i]);
      }
      Thread.Sleep(2000);
      ClickApplyFieldsButton();
    }

    public void ClickApplyFieldsButton() => ActionsHelper.Click(_byApplyButton);

    //Map the properties to takeoff quantities
    public void MapPropertiesToTakeoffQuantities(string[] properties, int[] index)
    {
      for (int i = 0; i < properties.Length; i++)
      {
        ClickTakeoffQuantityTextBox(index[i]);
        _waitHelper.PowerNap("medium");
        SelectPropertiesMappingDropdownItem(properties[i]);
      }
    }

    public void ClickTakeoffQuantityTextBox(int index) => ActionsHelper.Click(_byTakeoffQuantityTextBox, index);

    public void SelectPropertiesMappingDropdownItem(string property)
    {
      ActionsHelper.ClickOnEqualText(_byPropertiesMappingDropdown, property);
    }

    public void ClickPropertyStructureDropdown() => ActionsHelper.Click(_byPropertyStructureDropdown);

    public void SelectOrDeselectAPropertyStructureDropdownItemsByValue(string[] PropertyStructure)
    {
      ClickPropertyStructureDropdown();
      foreach (string properties in PropertyStructure)
        ActionsHelper.ClickOnEqualText(_byPropertyStructureDropdownItems, properties);
    }

    public void SelectModelCheckbox() => ActionsHelper.Click(_bySelectModel);

    public void ClickDeleteIcon() => ActionsHelper.Click(_byDeleteIcon);

    public void ClickDeleteModelSubmit() => ActionsHelper.Click(_byModelSubmit);

    public void DeleteModel()
    {
      SelectModelCheckbox();
      ClickDeleteIcon();
      ClickDeleteModelSubmit();
    }

    public bool IsNoModelMessageDisplayed() => ActionsHelper.IsElementDisplayed(_byNoModelMessage);

    public void ClickCancelDelete()
    {
      SelectModelCheckbox();
      ClickDeleteIcon();
      ActionsHelper.Click(_byCancelDelete);
    }

    public void ClickOnFirstModelThumbnail() => ActionsHelper.Click(_ModelsRows, index: 0);

    public void ClearPropertiesSearchTextInput() => ActionsHelper.Clear(_byPropertiesSearchTextInput);
    public List<string> GetSelectedValuesofSelectPropertiesCheckboxes()
    {
      List<string> selectedValuesofSelectPropertiesCheckboxes = ActionsHelper.ReturnTextFromWebElementsCollection(_bySelectPropertiesCheckboxesSelected);
      return selectedValuesofSelectPropertiesCheckboxes;
    }
    #endregion // Methods
  }
}
