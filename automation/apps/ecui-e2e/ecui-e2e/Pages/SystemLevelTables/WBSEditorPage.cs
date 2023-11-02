using Dynamitey.DynamicObjects;
using ecui_e2e.Helper.SystemLevelTables;
using MEP.automation.core;
using OpenQA.Selenium;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ecui_e2e.Pages.SystemLevelTables
{
  public class WBSEditorPage : BasePageModel
  {
    public WorkBreakdown WorkBreakdown;
    public WBSEditorPage(WebDriverManager webDriverManager, WorkBreakdown workBreakdown) : base(webDriverManager)
    {
      this.WorkBreakdown = workBreakdown;
    }

    #region // By Locators
    private By _byHierarchyLevelsApplied = By.CssSelector("div[id='wbs-hierarchy-levels-applied'] span");
    private By _byWBSLevelNameTextInputs = By.CssSelector("input[id*='wbsType']");
    private By _byGearIcon = By.Id("wbs-settingsButton");
    private By _byAddLevel1Button = By.Id("wbs-level-addButton");
    private By _byWBSItemRows = By.Id("wbs-row");
    private By _byCodeTextInput = By.CssSelector("div[id='wbs-code'] text-input div input");
    private By _byDescriptionTextInput = By.CssSelector("div[id='wbs-name'] text-input div input");
    private By _byCodeField = By.Id("wbs-code");
    private By _byDescriptionField = By.CssSelector("div[class='col-6 pl-2 text-left'][id='wbs-description']");
    private By _byWbsItemRows = By.Id("wbs-row");
    private By _byaddChildLevelButton = By.Id("wbs-child-level-add");
    #endregion // By Locators

    #region // Methods

    public int GetNoOfHierarchyLevelsApplied() 
    {
      string str = ActionsHelper.ReturnText( _byHierarchyLevelsApplied);
      var result = str.Split(": ");
      return Int32.Parse(result[1]);
    }

    public void OpenSettingsPanel()
    {
      ActionsHelper.Click(_byGearIcon);
    }

    public List<string> GetWBSLevelNames() => ActionsHelper.ReturnAttributeValueFromACollectionOfWebElements(_byWBSLevelNameTextInputs, "title");

    public void ClickAddLevel1Button()
    {
      ActionsHelper.Click(_byAddLevel1Button);
    }

    // Fills in the code for the newly inserted WBS item row that is already in edit mode.
    public void EnterWBSItemCode(string code)
    {
      WorkBreakdown.Code = code;
      WaitHelper.WaitUntilVisibilityOfAllElementsLocatedBy(_byCodeTextInput);
      ActionsHelper.MoveToElement(_byCodeTextInput);

      ActionsHelper.Click(_byCodeTextInput);
      ActionsHelper.Clear(_byCodeTextInput);
      ActionsHelper.SendKeys(_byCodeTextInput, code);
    }

    public void ClickWBSItemCodeFieldByIndex(int index) => ActionsHelper.Click(_byCodeField, index: index);

    // Activates the edit mode by clicking on a WBS item code field by its index, then enters the value into the code text input.
    public void EditWBSItemCode(int index, string code)
    {
      ClickWBSItemCodeFieldByIndex(index);
      EnterWBSItemCode(code);
    }

    // Fills in the description for the newly inserted WBS item row that is already in edit mode.
    public void EnterWBSItemDescription(string description)
    {
      WorkBreakdown.Description = description;
      WaitHelper.WaitUntilVisibilityOfAllElementsLocatedBy(_byDescriptionTextInput);
      ActionsHelper.MoveToElement(_byDescriptionTextInput);
      ActionsHelper.Click(_byDescriptionTextInput);
      ActionsHelper.Clear(_byDescriptionTextInput);
      ActionsHelper.SendKeys(_byDescriptionTextInput, description);
    }

    public void ClickWBSItemDescriptionFieldByIndex(int index) => ActionsHelper.Click(_byDescriptionField, index: index);

    // Activates the edit mode by clicking on a WBS item description field by its index, then enters the value into the code text input.
    public void EditWBSItemDescription(int index, string description)
    {
      ClickWBSItemDescriptionFieldByIndex(index);
      EnterWBSItemDescription(description);
    }

    public int GetCountOfVisibleWBSItemRows()
    {
      WaitHelper.WaitUntilVisibilityOfAllElementsLocatedBy(_byWBSItemRows);
      return ActionsHelper.ReturnCount(_byWbsItemRows);
    }

    public void ClickAddChildLevelButtonLocatedAtTheLastIndex()
    {
      int totalCount = ActionsHelper.ReturnCount(_byaddChildLevelButton);
      ActionsHelper.Click(_byaddChildLevelButton, totalCount - 1);
    }
    #endregion // Methods
  }
}
