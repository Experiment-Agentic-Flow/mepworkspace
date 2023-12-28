using MEP.automation.core;
using OpenQA.Selenium;

namespace sxui_e2e.Pages
{
  public class SearchPage : BasePageModel
  {
    public SearchPage(WebDriverManager WebDriverManager) : base(WebDriverManager)
    {
    }

    #region By Locators

    private By _byButtonAddItem = By.Id("add-search-item");
    private By _byButtonSearch = By.Id("btnSearch");
    private By _byGridCheckBox = By.CssSelector(".dx-checkbox-icon");
    private By _byInputSearch = By.Id("contentSearchInput");
    private By _byItemsSelectedCount = By.Id("showSelectedSearchResultsCount");
    private By _byModalAddNewBOMButtonAdd = By.Id("addNewBomSubmitBtn");
    private By _byModalAddNewBOMDescription = By.Id("bomDescription");
    private By _byModalAddNewBOMName = By.Id("newBomName");
    private By _byModalButtonAddNewBOM = By.Id("buttonCreateNewBOMOption");
    private By _byModalDropDownBOMSelection = By.Id("bomSelectionDropdown");
    private By _byModalDropDownButtonProjects = By.CssSelector(".dx-dropdowneditor-button");
    private By _byModalDropDownProjects = By.CssSelector(".project-item");
    private By _bySearchMessage = By.Id("beginYourSearchMessage");
    private By _bySearchMessageTitle = By.Id("title");
    private By _byToastSuccessAddItem = By.Id("addBomLineSuccessToast");
    private By _byModalAddItemsDropDownBoxProjects = By.Id("dropDownAssignToProject");


    #endregion By Locators

    #region Methods

    public void ClickAddItemButton() => ActionsHelper.Click(_byButtonAddItem);

    public void ClickGridCheckBox(int index) => ActionsHelper.Click(_byGridCheckBox, index: index);

    public void ClickSearchButton() => ActionsHelper.Click(_byButtonSearch);

    public void EnterBOM(string name, string description)
    {
      ActionsHelper.Click(_byModalDropDownBOMSelection);
      ActionsHelper.Click(_byModalButtonAddNewBOM);
      ActionsHelper.SendKeys(_byModalAddNewBOMName, name);
      ActionsHelper.SendKeys(_byModalAddNewBOMDescription, description);
      ActionsHelper.Click(_byModalAddNewBOMButtonAdd);
    }

    public void EnterProject(string project)
    {
      ActionsHelper.Click(_byModalDropDownButtonProjects);
      ActionsHelper.ClickOnEqualText(_byModalDropDownProjects, project);
    }

    public void EnterSearchData(string data) => ActionsHelper.SendKeys(_byInputSearch, data);

    public string ReturnItemSelectedCount() => ActionsHelper.ReturnText(_byItemsSelectedCount);

    public string ReturnStartMessage() => ActionsHelper.ReturnText(_bySearchMessage);

    public string ReturnStartMessageTitle() => ActionsHelper.ReturnText(_bySearchMessageTitle);

    public void WaitUntilSearchButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonSearch);

    public void WaitUntilToastSuccessAddItemIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byToastSuccessAddItem);

    public void WaitUntilProjectsDropDownBoxIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalAddItemsDropDownBoxProjects);

    #endregion Methods
  }
}
