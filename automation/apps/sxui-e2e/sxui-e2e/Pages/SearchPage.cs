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
    private By _byModalAddItemsDropDownBoxProjects = By.Id("dropDownAssignToProject");
    private By _byModalAddNewBOMButtonAdd = By.Id("addNewBomSubmitBtn");
    private By _byModalAddNewBOMDescription = By.Id("bomDescription");
    private By _byModalAddNewBOMName = By.Id("newBomName");
    private By _byModalAddNewBOMPopup = By.Id("addNewBomPopupContainer");
    private By _byModalButtonAddNewBOM = By.Id("buttonCreateNewBOMOption");
    private By _byModalDropDownBOMSelection = By.Id("bomSelectionDropdown");
    private By _byModalDropDownButtonProjects = By.CssSelector(".dx-dropdowneditor-button");
    private By _byModalDropDownProjects = By.CssSelector(".project-item");
    private By _bySearchMessage = By.Id("beginYourSearchMessage");
    private By _bySearchMessageTitle = By.Id("title");
    private By _byToastSuccessAddItem = By.Id("addBomLineSuccessToast");

    #endregion By Locators

    #region Methods

    public void ClickAddItemButton() => ActionsHelper.Click(_byButtonAddItem);

    public void ClickAddNewBOMAddButton() => ActionsHelper.Click(_byModalAddNewBOMButtonAdd);

    public void ClickAddNewBOMButton() => ActionsHelper.Click(_byModalButtonAddNewBOM);

    public void ClickBomDropdown() => ActionsHelper.Click(_byModalDropDownBOMSelection);

    public void ClickGridCheckBox(int index) => ActionsHelper.Click(_byGridCheckBox, index: index);

    public void ClickSearchButton() => ActionsHelper.Click(_byButtonSearch);

    public void EnterNewBomDescription(string description) => ActionsHelper.SendKeys(_byModalAddNewBOMDescription, description);

    public void EnterNewBomName(string name) => ActionsHelper.SendKeys(_byModalAddNewBOMName, name);

    public void EnterProject(string project)
    {
      ActionsHelper.Click(_byModalDropDownButtonProjects);
      ActionsHelper.ClickOnEqualText(_byModalDropDownProjects, project);
    }

    public void EnterSearchData(string data) => ActionsHelper.SendKeys(_byInputSearch, data);

    public string ReturnItemSelectedCount() => ActionsHelper.ReturnText(_byItemsSelectedCount);

    public string ReturnStartMessage() => ActionsHelper.ReturnText(_bySearchMessage);

    public string ReturnStartMessageTitle() => ActionsHelper.ReturnText(_bySearchMessageTitle);

    public void WaitUntilAddNewBomAddButtonClickable() => WaitHelper.WaitUntilElementIsClickable(_byModalAddNewBOMButtonAdd);

    public void WaitUntilAddNewBOMPopupIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalAddNewBOMPopup);

    public void WaitUntilProjectsDropDownBoxIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalAddItemsDropDownBoxProjects);

    public void WaitUntilSearchButtonIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byButtonSearch);

    public void WaitUntilToastSuccessAddItemIsInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byToastSuccessAddItem);

    public void WaitUntilToastSuccessAddItemIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byToastSuccessAddItem);

    #endregion Methods
  }
}
