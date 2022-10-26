using ecui_e2e.Helper.CostLibraries;
using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class WBSCreationWizardPage: BasePageModel
  {
    public WBSCreationWizardPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    private By _byWBSName = By.Id("name");
    private By _byHierarchyLevelNameTextInputs = By.CssSelector("input[id*=wbsType]");

    // IWebElement elements

    private IWebElement _wbsName => WebDriver.FindElement(_byWBSName);
    private IWebElement _createButton => WebDriver.FindElement(By.Id("createButton"));
    private IWebElement _hierarchyLevelsTextInput => WebDriver.FindElement(By.Id("wbs-hierarchy-input"));

    // IReadOnlyCollection<IWebElement> elements

    private IReadOnlyCollection<IWebElement> _hierarchyLevelNameTextInputs => WebDriver.FindElements(_byHierarchyLevelNameTextInputs);

    public void ClickCreateButton() => ActionsHelper.Click(_createButton);

    public string GetWBSName()
    {
      WaitHelper.WaitUntilElementAttributeValueIsNotEqual(_byWBSName, "title", "");
      return ActionsHelper.ReturnAttributeValue(_wbsName, _byWBSName, "title");
    }

    public void EditWBSName(string wbsName)
    {
      ActionsHelper.ClearAndSendKeys(_wbsName, wbsName);
    }

    public void EditHierarchyLevelsTextInput(int noOfHierarchyLevels)
    {
      ActionsHelper.ClearAndSendKeys(_hierarchyLevelsTextInput, noOfHierarchyLevels.ToString());
    }

    public void ChangeTheNumberOfHierarchyLevelsAndPressTabKey(int noOfHierarchyLevels)
    {
      EditHierarchyLevelsTextInput(noOfHierarchyLevels);
      ActionsHelper.HitTabKey();
      if (noOfHierarchyLevels <= 7 && noOfHierarchyLevels >= 1)
      {
        WaitHelper.WaitUntilCountIs(_byHierarchyLevelNameTextInputs, noOfHierarchyLevels);
      }
    }

    public void EditHierarchyLevelNamesByIndex(int index, string levelName)
    {
      ActionsHelper.ClearAndSendKeys(_hierarchyLevelNameTextInputs.ElementAt(index), levelName);
    }

    public int GetCountOfHierarchyLevelNameTextInputs()
    {
      return _hierarchyLevelNameTextInputs.Count;
    }

    public void EditHierarchyLevelNames(List<string> levelNames)
    {
      int count = GetCountOfHierarchyLevelNameTextInputs();
      for (int i = 0; i < count; i++)
      {
        EditHierarchyLevelNamesByIndex(i, levelNames[i]);
      }
    }

    public List<string> GetWBSLevelNames() => ActionsHelper.ReturnAttributeValues(_hierarchyLevelNameTextInputs, _byHierarchyLevelNameTextInputs, "title");
  }
}
