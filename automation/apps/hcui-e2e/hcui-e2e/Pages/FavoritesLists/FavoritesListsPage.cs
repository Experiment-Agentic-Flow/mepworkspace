using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System;

namespace hcui_e2e.Pages.FavoritesLists
{
  public class FavoritesListsPage : BasePageModel
  {
    private readonly WebDriverManager _webDriverManager;
    private WaitHelper _waitHelper;

    public FavoritesListsPage(WaitHelper waitHelper, WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _waitHelper = waitHelper;
      _webDriverManager = webDriverManager;
    }

    #region By locators

    private By _byAddListButton = By.Id("addListButton");
    private By _byCancelNewList = By.Id("btnCancelNewList");
    private By _byChevron = By.CssSelector(".dx-treelist-icon-container");
    private By _byCreateListButton = By.Id("btnCreateList");
    private By _byDeleteListButton = By.Id("deleteListButton");
    private By _byEditButton = By.Id("editListButton");
    private By _byFavoriteList = By.CssSelector("[data-test-isseeded='false']");
    private By _byGreenToastMessage = By.Id("toastSuccess");
    private By _byListName = By.Id("listDescription");
    private By _byMenuMyContent = By.Id("menuMycontent");
    private By _byModalCancel = By.Id("modalCancel");
    private By _byModalSubmit = By.Id("modalSubmit");
    private By _byMyContentMenuDownArrow = By.CssSelector(".menu-toggle-arrow.center.ticons.ticons-chevron_down");
    private By _byMyContentMenuUpArrow = By.CssSelector(".menu-toggle-arrow.center.ticons.ticons-chevron_up");
    private By _byAddTopLevelList = By.Id("addTopLevelList");
    private By _byDeleteListItem = By.Id("deleteContentListItem");

    #endregion By locators

    #region Methods

    public void ClickMenuMyContent() => ActionsHelper.Click(_byMenuMyContent);

    public bool IsMyContentMenuIsCollapsed() => ActionsHelper.IsElementDisplayed(_byMyContentMenuDownArrow, Times.FIVE_SECONDS);

    public bool IsInputTextboxEnabled() => ActionsHelper.IsElementEnabled(_byListName);

    public bool IsDeleteButtonEnabled() => ActionsHelper.IsElementEnabled(_byDeleteListButton, Times.THREE_SECONDS);

    public bool IsDeleteListItemButtonEnabled() => ActionsHelper.IsElementEnabled(_byDeleteListItem, Times.THREE_SECONDS);

    public void ClickAddListButton() => ActionsHelper.Click(_byAddListButton);

    public void ClickAddTopLevelList() => ActionsHelper.Click(_byAddTopLevelList);

    public void ClickCreateListButton()
    {
      ActionsHelper.MoveToElement(_byCreateListButton);

      ActionsHelper.Click(_byCreateListButton);
    }

    public void ClickDeleteListButton() => ActionsHelper.Click(_byDeleteListButton);

    public void ClickEditButton() => ActionsHelper.Click(_byEditButton);

    public void ClickModalSubmit() => ActionsHelper.Click(_byModalSubmit);

    public void ClickMyContentMenu() => ActionsHelper.Click(_byMenuMyContent);

    public void ClickNameDisplayed(int i)
    {
      try
      {
        ActionsHelper.MoveToElement(_byFavoriteList, i);
        ActionsHelper.Click(_byFavoriteList, i);
      }
      catch (System.Exception)
      {
        ActionsHelper.MoveToElement(_byFavoriteList, i);
        ActionsHelper.Click(_byFavoriteList, i);
      }
    }

    public void ClickNameDisplayed()
    {
      int dataTestRow = Convert.ToInt32(DataTestRow());
      By _byFavoriteList = By.CssSelector($"[data-test-isseeded='false'][data-test-row='{dataTestRow}']");
      try
      {
        ActionsHelper.MoveToElement(_byFavoriteList);
        ActionsHelper.Click(_byFavoriteList);
      }
      catch (System.Exception)
      {
        ActionsHelper.MoveToElement(_byFavoriteList);
        ActionsHelper.Click(_byFavoriteList);
      }
    }

    public void ClickNestedNameDisplayed()
    {
      int dataTestRow = Convert.ToInt32(DataTestRow());
      By _byFavoriteList = By.CssSelector($"[data-test-isseeded='false'][data-test-row='{dataTestRow + 1}']");
      ActionsHelper.Click(_byFavoriteList);
    }

    public void ClickOnChevron()
    {
      int dataTestRow = Convert.ToInt32(DataTestRow());
      ActionsHelper.Click(_byChevron, dataTestRow);
    }

    public void ClickTitleName() => ActionsHelper.Click(_byFavoriteList);

    public int CountNameDisplayed() => ActionsHelper.ReturnCount(_byFavoriteList, Times.FIVE_SECONDS);

    public string DataTestRow() => ActionsHelper.ReturnAttributeValue(_byFavoriteList, "data-test-row");

    public void DragAndDropFavoriteList()
    {
      int dataTestRow = Convert.ToInt32(DataTestRow());

      By _byfirstFavoriteList = By.CssSelector($"[data-test-isseeded='false'][data-test-row='{dataTestRow}']");

      By _bySecondFavoriteList = By.CssSelector($"[data-test-isseeded='false'][data-test-row='{dataTestRow + 1}']");

      ActionsHelper.DragAndDrop(_byfirstFavoriteList, _bySecondFavoriteList, indexSource: dataTestRow, indexTarget: dataTestRow + 1);
    }

    public void EnterListName(string listName)
    {
      const int maxAttempts = 2;
      int attempts = 0;
      bool isTextEntered = false;

      while (attempts < maxAttempts && !isTextEntered)
      {
        ActionsHelper.SendKeys(_byListName, listName);

        // Verify that the text has been entered correctly using JavaScript
        // JavaScript executor is used here because sometimes the standard WebDriver methods
        // may not accurately reflect the current state of the input field. Using JavaScript
        // allows us to directly access the value of the input field and ensure it matches
        // the expected text.
        // CI/CD Issue: It has been observed that the text is not being entered into the text box
        // both locally and in the CI/CD pipeline, causing failures in creating estimates, lists, etc.
        IJavaScriptExecutor js = (IJavaScriptExecutor)_webDriverManager.WebDriver;
        string enteredText = (string)js.ExecuteScript("return arguments[0].value;", _waitHelper.WaitUntilElementIsVisible(_byListName));

        if (enteredText == listName)
        {
          isTextEntered = true;
        }
        else
        {
          attempts++;
        }
      }

      if (!isTextEntered)
      {
        throw new Exception("Failed to enter list name after multiple attempts.");
      }
    }

    public bool IsCreateListButtonEnabled() => ActionsHelper.IsElementEnabled(_byCreateListButton, Times.ONE_SECOND);

    public bool IsMyContentMenuCollapsed() => ActionsHelper.IsElementDisplayed(_byMyContentMenuDownArrow, Times.FIVE_SECONDS);

    public bool IsMyContentMenuExpanded() => ActionsHelper.IsElementDisplayed(_byMyContentMenuUpArrow, Times.FIVE_SECONDS);

    public string NameDisplayedValue() => ActionsHelper.ReturnText(_byFavoriteList, index: 0);

    public string NestedFavoriteNameDisplayed() => ActionsHelper.ReturnText(_byFavoriteList, index: 1);

    public void RenameListName(string editedName)
    {
      ActionsHelper.Clear(_byListName);
      ActionsHelper.SendKeys(_byListName, editedName);
    }

    public void VerifyGreenToastMessage(string toastmessage) => WaitHelper.WaitUntilTextIsPresentInElementLocated(_byGreenToastMessage, toastmessage);

    public void WaitForCancelButtonToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byModalCancel);

    public void WaitForCancelButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byModalCancel);

    public void WaitForCancelNewListButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCancelNewList);

    public void WaitForCreateButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateListButton);

    public void WaitForEditButtonToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byEditButton);

    public void WaitForFavoriteListDescriptionToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavoriteList);

    public void WaitForFavoriteListNameToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byFavoriteList);

    public void WaitForInputTextBoxToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byListName);

    public void WaitForGreenToastMessageToBeInvisible() => WaitHelper.WaitUntilElementIsInvisible(_byGreenToastMessage);

    public void WaitForGreenToastMessageToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byGreenToastMessage);

    #endregion Methods
  }
}
