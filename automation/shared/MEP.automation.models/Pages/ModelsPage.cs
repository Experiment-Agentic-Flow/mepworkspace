
using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;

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

    #endregion // Methods
  }
}
