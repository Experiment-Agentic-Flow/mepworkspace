using hcui_e2e.Helper.Contacts;
using hcui_e2e.Pages.Contacts;
using MEP.automation.core;
using MEP.automation.core.Helper;
using MEP.automation.core.Values;
using Newtonsoft.Json;
using OpenQA.Selenium;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;

namespace hcui_e2e.Steps.ContactsSteps
{
  [Binding]
  public sealed class ContactsSteps
  {
    private WebDriverManager _webDriverManager;    
    private ContactHelper _contactHelper;
    private ContactsPage _contactsPage;

    public ContactsSteps(WebDriverManager webDriverManager, ContactHelper contactHelper, ContactsPage contactsPage)
    {
      _webDriverManager = webDriverManager;
      _contactHelper = contactHelper;
      _contactsPage = contactsPage;
    }

    [When(@"the user creates a contact")]
    public void WhenTheUserCreatesAContact()
    {
      _contactHelper.CreateContact();
    }

    [Then(@"the contact is created")]
    [Then(@"the edit contact is cancelled")]
    [Then(@"the delete contact is cancelled")]
    public void ThenTheContactIsCreated()
    {
      Contacts contacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[0];
      _contactsPage.WaitForNameDisplayedValueToBeVisible();
      _contactsPage.NameDisplayedValue().ShouldBe(contacts.VisibleName);
      _contactsPage.EmailDisplayedValue().ShouldBe(contacts.VisibleEmail);
      _contactsPage.CompanyDisplayedValue().ShouldBe(contacts.VisibleCompany);
      _contactHelper.DeleteAllContacts();
    }

    [When(@"the user deletes all contacts")]
    public void WhenTheUserDeletesAllContacts()
    {
      _contactHelper.CreateContact();
      _contactHelper.DeleteAllContacts();
    }

    [Then(@"all the contacts are deleted")]
    [Then(@"the create contact is cancelled")]
    public void ThenAllTheContactsAreDeleted()
    {
      _contactsPage.NoItemsMessageValue().ShouldBe("There are no contacts to display. Create a contact by pressing the \"Create Contact\" button.");
    }

    [When(@"the user edits a contact")]
    public void WhenTheUserEditAContact()
    {
      _contactHelper.CreateContact();
      _contactHelper.UpdateContact();
    }

    [Then(@"the contact is edited")]
    public void ThenTheContactAreEdited()
    {
      Contacts updatedContacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[1];
      _contactsPage.NameDisplayedValue().ShouldBe(updatedContacts.VisibleName);
      _contactsPage.EmailDisplayedValue().ShouldBe(updatedContacts.VisibleEmail);
      _contactsPage.CompanyDisplayedValue().ShouldBe(updatedContacts.VisibleCompany);
      _contactHelper.DeleteAllContacts();
    }

    [When(@"the user cancels creates contact")]
    public void WhenTheUserCancelsCreatesContact()
    {
      _contactHelper.CancelCreateContact();
    }

    [When(@"the user cancels edit contact")]
    public void WhenTheUserCancelsEditContact()
    {
      _contactHelper.CreateContact();
      _contactHelper.CancelUpdateContact();
    }

    [When(@"the user cancels deletes contact")]
    public void WhenTheUserCancelsDeletesContact()
    {
      _contactHelper.CreateContact();
      _contactHelper.CancelDeleteContact();
    }
  }
}
