using MEP.automation.core;
using MEP.automation.core.Helpers;
using MEP.automation.core.Values;
using OpenQA.Selenium;
using System.Collections.Generic;
using System.Linq;
using TechTalk.SpecFlow;

namespace hcui_e2e.Pages.Contacts
{
  [Binding]
  public class ContactsPage : BasePageModel
  {
    public ContactsPage(WebDriverManager webDriverManager) : base(webDriverManager)
    {
    }

    // Elements

    private By _byMenuContacts = By.Id("menuContacts");
    private By _byCreateContact = By.Id("sidePanelButton");
    private IWebElement _addressLine1Textbox => WebDriver.FindElement(By.Name("addressLine1"));
    private IWebElement _addressLine2Textbox => WebDriver.FindElement(By.Name("addressLine2"));
    private IReadOnlyCollection<IWebElement> _allContactNames => WebDriver.FindElements(By.CssSelector("[data-test-field=\"name\"]"));
    private IWebElement _cancelDeleteButton => WebDriver.FindElement(By.Id("modalCancel"));
    private IWebElement _cancelEditButton => WebDriver.FindElement(By.Id("cancelCreateNewContact"));    
    private IWebElement _cityTextbox => WebDriver.FindElement(By.Name("city"));
    private IWebElement _companylDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"company\"]"));
    private IWebElement _companyTextbox => WebDriver.FindElement(By.Name("company"));
    private IWebElement _countryDropdownArrow => WebDriver.FindElement(By.ClassName("ng-arrow-wrapper"));    
    private IReadOnlyCollection<IWebElement> _countryToSelect => WebDriver.FindElements(By.ClassName("country-dropdown"));
    private IWebElement _createButton => WebDriver.FindElement(By.Id("createNewContact"));
    private IWebElement _createContactButton => WebDriver.FindElement(By.Id("sidePanelButton"));
    private IWebElement _deleteButton => WebDriver.FindElement(By.Id("deleteContact"));
    private IWebElement _editButton => WebDriver.FindElement(By.Id("editButton"));
    private IWebElement _emailDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"email\"]"));
    private IWebElement _emailTextbox => WebDriver.FindElement(By.Name("email"));
    private IWebElement _firstNameTextbox => WebDriver.FindElement(By.Name("firstName"));
    private IWebElement _lastNameTextbox => WebDriver.FindElement(By.Name("lastName"));
    private IWebElement _menuContacts => WebDriver.FindElement(By.Id("menuContacts"));
    private IWebElement _menuProjects => WebDriver.FindElement(By.Id("menuProjects"));
    private IWebElement _nameDisplayed => WebDriver.FindElement(By.CssSelector("[data-test-field=\"name\"]"));
    private IWebElement _noItemsMessage => WebDriver.FindElement(By.Id("noItemsMessage"));
    private IWebElement _saveButton => WebDriver.FindElement(By.Id("createNewContact"));
    private IWebElement _stateProvinceRegionTextbox => WebDriver.FindElement(By.Name("stateProvince"));
    private IWebElement _telephoneNumberTextbox => WebDriver.FindElement(By.Name("phoneNumber"));
    private IWebElement _yesDeleteButton => WebDriver.FindElement(By.Id("modalSubmit"));
    private IWebElement _zipPostalCodeTextbox => WebDriver.FindElement(By.Name("postalCode"));

    // methods

    public void ClickCancelDeleteButton() => ActionsHelper.Click(_cancelDeleteButton);
    public void ClickCancelEditButton() => ActionsHelper.Click(_cancelEditButton);    
    public void ClickCountryDropdownArrow() => ActionsHelper.Click(_countryDropdownArrow);
    public void ClickCreateButton() => ActionsHelper.Click(_createButton);
    public void ClickCreateContactButton() => ActionsHelper.Click(_createContactButton);
    public void ClickDeleteButton() => ActionsHelper.Click(_deleteButton);
    public void ClickEditButton() => ActionsHelper.Click(_editButton);
    public void ClickFirstContactName() => ActionsHelper.Click(_allContactNames.ElementAt(0));
    public void ClickMenuContacts() => ActionsHelper.Click(_menuContacts);
    public void ClickMenuProjects() => ActionsHelper.Click(_menuProjects);
    public void ClickSaveButton() => ActionsHelper.Click(_saveButton);
    public void ClickYesDeleteButton() => ActionsHelper.Click(_yesDeleteButton);
    public string CompanyDisplayedValue() => ActionsHelper.ReturnText(_companylDisplayed, By.CssSelector("[data-test-field=\"company\"]"));
    public int CountOfAllContactsDisplayed() => ActionsHelper.ReturnCount(_allContactNames, By.CssSelector("[data-test-field=\"name\"]"), Times.THIRTY_SECONDS);
    public string EmailDisplayedValue() => ActionsHelper.ReturnText(_emailDisplayed, By.CssSelector("[data-test-field=\"email\"]"));
    public void EnterAddressLine1(string addressLine1) => ActionsHelper.ClearAndSendKeys(_addressLine1Textbox, addressLine1);
    public void EnterAddressLine2(string addressLine2) => ActionsHelper.ClearAndSendKeys(_addressLine2Textbox, addressLine2);
    public void EnterCity(string city) => ActionsHelper.ClearAndSendKeys(_cityTextbox, city);
    public void EnterCompany(string company) => ActionsHelper.ClearAndSendKeys(_companyTextbox, company);
    public void EnterEmail(string email) => ActionsHelper.ClearAndSendKeys(_emailTextbox, email);
    public void EnterFirstName(string firstName) => ActionsHelper.ClearAndSendKeys(_firstNameTextbox, firstName);
    public void EnterLastName(string lastName) => ActionsHelper.ClearAndSendKeys(_lastNameTextbox, lastName);
    public void EnterStateProvinceRegion(string stateProvinceRegion) => ActionsHelper.ClearAndSendKeys(_stateProvinceRegionTextbox, stateProvinceRegion);
    public void EnterTelephoneNumber(string telephoneNumber) => ActionsHelper.ClearAndSendKeys(_telephoneNumberTextbox, telephoneNumber);
    public void EnterZipPostalCode(string zipPostalCode) => ActionsHelper.ClearAndSendKeys(_zipPostalCodeTextbox, zipPostalCode);
    public string NoItemsMessageValue() => ActionsHelper.ReturnText(_noItemsMessage, By.Id("noItemsMessage"));
    public void SelectCountry(string country) => ActionsHelper.ClickSpecificRecord(_countryToSelect, country);
    public void WaitForCreateButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(By.Id("createNewContact"));
    public bool WaitForNoItemsToBeVisibile() => ActionsHelper.IsElementVisible(By.Id("noItemsMessage"), Times.ONE_SECOND);
    public void WaitForSaveButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(By.Id("createNewContact"));
    public void WaitForYesDeleteButtonToBeInvisibile() => WaitHelper.WaitUntilElementIsInvisible(By.Id("modalSubmit"));
    public string NameDisplayedValue()
    {
      WaitHelper.WaitUntilElementIsVisible(By.CssSelector("[data-test-field=\"name\"]"));
      return ActionsHelper.ReturnText(_nameDisplayed, By.CssSelector("[data-test-field=\"name\"]"));
    }
    public void WaitForCreateContactToBeVisible() => WaitHelper.WaitUntilElementIsVisible(_byCreateContact);
    public void WaitForMenuContactsIsVisible() => WaitHelper.WaitUntilElementIsVisible(_byMenuContacts);
  }
}
