using MEP.automation.core;
using OpenQA.Selenium;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class WBSCreationWizardPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;

    public WBSCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
    }

    #region // By Locators

    private By _byCreateButton = By.Id("createButton");
    private By _byHierarchyLevelNameTextInputs = By.CssSelector("input[id*=wbsType]");
    private By _byHierarchyLevelsTextInput = By.Id("wbs-hierarchy-input");
    private By _byWBSName = By.Id("name");

    #endregion // By Locators

    #region // Methods

    public void ChangeTheNumberOfHierarchyLevelsAndPressTabKey(int noOfHierarchyLevels)
    {
      EditHierarchyLevelsTextInput(noOfHierarchyLevels);
      _webDriverManager.WebDriver.SwitchTo().ActiveElement().SendKeys(Keys.Tab); if (noOfHierarchyLevels <= 7 && noOfHierarchyLevels >= 1)
      {
        WaitHelper.WaitUntilCountIs(_byHierarchyLevelNameTextInputs, noOfHierarchyLevels);
      }
    }

    public void ClickCreateButton() => ActionsHelper.Click(_byCreateButton);

    public void EditHierarchyLevelNames(List<string> levelNames)
    {
      int count = GetCountOfHierarchyLevelNameTextInputs();
      for (int i = 0; i < count; i++)
      {
        EditHierarchyLevelNamesByIndex(i, levelNames[i]);
      }
    }

    public void EditHierarchyLevelNamesByIndex(int index, string levelName)
    {
      ActionsHelper.Click(_byHierarchyLevelNameTextInputs, index);
      ActionsHelper.Clear(_byHierarchyLevelNameTextInputs, index);
      ActionsHelper.SendKeys(_byHierarchyLevelNameTextInputs, levelName);
    }

    public void EditHierarchyLevelsTextInput(int noOfHierarchyLevels)
    {
      ActionsHelper.Click(_byHierarchyLevelsTextInput);
      ActionsHelper.Clear(_byHierarchyLevelsTextInput);
      ActionsHelper.SendKeys(_byHierarchyLevelsTextInput, noOfHierarchyLevels.ToString());
    }

    public void EditWBSName(string wbsName)
    {
      ActionsHelper.Click(_byWBSName);
      ActionsHelper.Clear(_byWBSName);
      ActionsHelper.SendKeys(_byWBSName, wbsName);
    }

    public int GetCountOfHierarchyLevelNameTextInputs()
    {
      return ActionsHelper.ReturnCount(_byHierarchyLevelNameTextInputs);
    }

    public List<string> GetWBSLevelNames() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byHierarchyLevelNameTextInputs, "title");

    public string GetWBSName()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byWBSName, "title", "");
      return ActionsHelper.ReturnAttributeValue(_byWBSName, "title");
    }

    #endregion // Methods
  }
}
