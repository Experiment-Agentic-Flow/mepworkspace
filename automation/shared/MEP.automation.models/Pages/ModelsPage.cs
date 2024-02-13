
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

    private By _byAddModelsButton = By.Id("add-models-button");
    private By _byAddModelsConfirmButton = By.Id("add-models-confirm");
    private By _byModelFilesAddModelsDialog = By.CssSelector("label[class=\"file-item-label\"]");
    private By _byModelNameCell = By.CssSelector("td div[data-test-field=\"name\"]");
    private By _byRootFolderAddModelsDialog = By.ClassName("root-folder");

    #endregion // By Locators

    #region // Methods

    public void ClickAddModelsButton() => ActionsHelper.Click(_byAddModelsButton);

    public void ClickAddModelsConfirmButton() => ActionsHelper.Click(_byAddModelsConfirmButton);

    public string ReturnModelName(int index) => ActionsHelper.ReturnText(_byModelNameCell, index);

    public void SelectAModelFileFromAddModelsDialog(int index) => ActionsHelper.Click(_byModelFilesAddModelsDialog, index);

    public void SelectRootFolderAddModelsDialog() => ActionsHelper.Click(_byRootFolderAddModelsDialog);

    public void WaitForModelNameToBeVisible(string modelName)
    {
      By modelNameCell = By.CssSelector($"td div[data-test-field=\"name\"][title*=\"{modelName}\"]");
      WaitHelper.WaitUntilElementIsVisible(modelNameCell, Times.MINUTE);
    }

    #endregion // Methods
  }
}
