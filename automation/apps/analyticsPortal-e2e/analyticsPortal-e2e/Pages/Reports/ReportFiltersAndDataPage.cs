using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;
using Xunit.Sdk;

namespace analyticsPortal_e2e.Pages.Reports
{
  class ReportFiltersAndDataPage : BasePageModel
  {
    private WebDriverManager _webDriverManager;
    private readonly WaitHelper _waitHelper;

    public ReportFiltersAndDataPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
      _webDriverManager = webDriverManager;
      _waitHelper = new WaitHelper(_webDriverManager);;
    }

    #region By Locators

    private By _byLoadingDataModal = By.CssSelector("div.modal-progress");
    private By _byReportPageTitle = By.CssSelector("div.modus-toolbar > h4");
    private By _byTextElementLoadingDataModal = By.CssSelector("p.card-caption");
    private By _byInternalComponentsReport = By.CssSelector("a > span[ng-reflect-tooltip= 'Click to go to Trimble Compone']");
    private By _byContractorSysqueReport = By.CssSelector("a > span[ng-reflect-tooltip$= 'SysQue Data']");
    private By _byFilterHeadings = By.CssSelector("h3.slicer-header-text");       //  text above filters (filter name)
    private By _byFilterDropdowns = By.CssSelector("[class='dropdown-chevron powervisuals-glyph chevron-down']");
    private By _byFilterClearSelections = By.CssSelector("span.slicer-header-clear.enable-hover");     // filter: clear selections btn
    private By _byChevronDown = By.CssSelector("[class='dropdown-chevron powervisuals-glyph chevron-down']");
    private By _byChevronUp = By.CssSelector("[class='dropdown-chevron powervisuals-glyph chevron-up']");
    private By _bySummaryStatisticsTitle = By.CssSelector("transform h3.preTextWithEllipsis");
    private By _bySummaryStatisticFields = By.CssSelector("svg.card");
    private By _byGridFirstColumn = By.CssSelector("div.mid-viewport > div > div > div > div > div:nth-child(2)");   // 
    private By _byGridEntireRow = By.CssSelector("div.mid-viewport > div > div > div > div"); 
    private By _byFilterCheckbox = By.CssSelector("div.slicerCheckbox");
    private By _byFilterSelectAllText = By.CssSelector("div.slicerCheckbox.partiallySelected + span.slicerText[title= 'Select all']");
    private By _byItemSearchVisualImage = By.CssSelector("div > visual-modern > div.visual-image");

    #endregion

    // filters
    private IReadOnlyCollection<IWebElement> _allFilterNames => WebDriver.FindElements(_byFilterHeadings);
    public List<string> GetAllFilterTitles() => ActionsHelper.ReturnTexts(_allFilterNames, _byFilterHeadings);
    private IReadOnlyCollection<IWebElement> _allClearSelectionsButton => WebDriver.FindElements(_byFilterClearSelections);

    // summary statistics boxes
    private IReadOnlyCollection<IWebElement> _allSummaryStatisticsTitles => WebDriver.FindElements(_bySummaryStatisticsTitle);
    public List<string> GetAllSummaryStatisticsTitles() => ActionsHelper.ReturnTexts(_allSummaryStatisticsTitles, _bySummaryStatisticsTitle);
    private IReadOnlyCollection<IWebElement> _allSummaryStatisticsFields => WebDriver.FindElements(_bySummaryStatisticFields);
    public List<string> GetAllSummaryStatistictsFields() => ActionsHelper.ReturnTexts(_allSummaryStatisticsFields, _bySummaryStatisticFields);

    // table data fields
    private IReadOnlyCollection<IWebElement> _allGridFirstColumnFirstRow => WebDriver.FindElements(_byGridFirstColumn);
    public List<string> GetAllGridFirstColumnFirstRow() => ActionsHelper.ReturnTexts(_allGridFirstColumnFirstRow, _byGridFirstColumn);
    private IReadOnlyCollection<IWebElement> _allGridEntireRow => WebDriver.FindElements(_byGridEntireRow);
    public List<string> GetAllGridDataEntireRow() => ActionsHelper.ReturnTexts(_allGridEntireRow, _byGridEntireRow);
    private IReadOnlyCollection<IWebElement> _allFilterCheckboxes => WebDriver.FindElements(_byFilterCheckbox);
    public List<string> GetAllFilterCheckboxes() => ActionsHelper.ReturnTexts(_allFilterNames, _byFilterHeadings);

    public void ClickFilterCheckbox(int index) => ActionsHelper.Click(_byFilterCheckbox, index: index);
    public void ClickAllFilterCheckbox(int index) => ActionsHelper.ClickByIndex(_allFilterCheckboxes, index: index);
    public void MoveToFilterCheckbox(int index) => ActionsHelper.MoveToElementByIndex(_byFilterCheckbox, index: index);
    public void MoveToFilterClearSelections(int index) => ActionsHelper.MoveToElementByIndex(_byFilterClearSelections, index: index);
    public bool FindSelectAllCheckboxText() => ActionsHelper.DoesElementExist(_byFilterSelectAllText);
    public void ClickFilterClearSelectionsButton(int index) => ActionsHelper.Click(_byFilterClearSelections, index: index);
    public void ClickChevronDown(int index) => ActionsHelper.Click(_byChevronDown, index: index);
    public void ClickChevronUp() => ActionsHelper.Click(_byChevronUp);
    public bool FindChevronUpElement() => ActionsHelper.DoesElementExist(_byChevronUp);
    public void ClickItemSearchVisualImage() => ActionsHelper.Click(_byItemSearchVisualImage);

    #region Methods

    public void SwitchToIframe(int index)
    {
      _webDriverManager.WebDriver.SwitchTo().Frame(index);
      _waitHelper.PowerNap("medium");
    }

    public void SwitchToParentFrame() => _webDriverManager.WebDriver.SwitchTo().ParentFrame();
    public string GetTitleSummaryStatisticBox(int index) => ActionsHelper.ReturnText(_bySummaryStatisticsTitle, index: index, 20000);
    public string GetTextGridFirstColumnRow(int index) => ActionsHelper.ReturnText(_byGridFirstColumn, index: index);
    public string CaptureFilterText() => ActionsHelper.ReturnText(_byFilterHeadings);

    #endregion

  }
}
