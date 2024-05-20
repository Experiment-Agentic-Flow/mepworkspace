using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using MEP.automation.quantityTakeoff.Configs;

namespace liveCount_e2e.Pages.Models
{
  public class ModelsPage : BasePageModel
  {
    public ModelsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    #region // By Locators

    private By _byAddModelButton = By.Id("add-models-button");
    private By _byAddModelConfirmButton = By.Id("add-models-confirm");
    private By _byAddModelContinueButton = By.Id("continue-confirm");
    private By _byModelFilesAddModelDialog = By.CssSelector("label[class=\"file-item-label\"]");
    private By _byModelNameCell = By.CssSelector("td div[data-test-field=\"name\"]");
    private By _byRootFolderAddModelDialog = By.ClassName("root-folder");
    private By _byItemTypesCheckbox = By.ClassName("item-types-label");

    #endregion // By Locators

    #region // Methods

    public void ClickAddModelButton() => ActionsHelper.Click(_byAddModelButton);

    public void ClickAddModelConfirmButton() => ActionsHelper.Click(_byAddModelConfirmButton);

    public void ClickAddModelContinueButton() => ActionsHelper.Click(_byAddModelContinueButton);

    public string ReturnModelName(int index) => ActionsHelper.ReturnText(_byModelNameCell, index);

    public void SelectAModelFileFromAddModelDialog(int index) => ActionsHelper.Click(_byModelFilesAddModelDialog, index);

    public void SelectRootFolderAddModelDialog() => ActionsHelper.Click(_byRootFolderAddModelDialog);

    public void WaitForModelNameToBeVisible(string modelName)
    {
      By modelNameCell = By.CssSelector($"td div[data-test-field=\"name\"][title*=\"{modelName}\"]");
      WaitHelper.WaitUntilElementIsVisible(modelNameCell, Times.MINUTE);
    }

    public int GetCountOfItemTypesCheckbox()
    {
      return ActionsHelper.ReturnCount(_byItemTypesCheckbox);
    }

    public void SelectOrDeselectItemTypeCheckboxByIndex(int index) => ActionsHelper.Click(_byItemTypesCheckbox, index);

    public void SelectOrDeselectAllItemTypesCheckBox()
    {
      int count = GetCountOfItemTypesCheckbox();
      for (int i = 0; i <= count - 1; i++)
      {
        SelectOrDeselectItemTypeCheckboxByIndex(i);
      }
    }

    public void SelectOrDeselectItemTypesCheckBoxesByValue(ItemType[] itemTypes)
    {
      int count = GetCountOfItemTypesCheckbox();

      for (int i = 0; i <= count - 1; i++)
      {
        string checkboxText = ActionsHelper.ReturnText(_byItemTypesCheckbox, i);
        foreach (ItemType itemType in itemTypes)
        {
          if (checkboxText.Equals(itemType.ToString()))
          {
            SelectOrDeselectItemTypeCheckboxByIndex(i);
            break;
          }
        }
      }
    }

    #endregion // Methods
  }
}
