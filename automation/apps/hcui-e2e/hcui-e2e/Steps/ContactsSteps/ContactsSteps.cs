using hcui_e2e.Helpers.Contacts;
using hcui_e2e.Pages.Contacts;
using MEP.automation.core;
using Newtonsoft.Json;
using Shouldly;
using System.Collections.Generic;
using System.IO;
using TechTalk.SpecFlow;
using Xunit;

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

    [When(@"the estimator creates a contact")]
    public void WhenTheEstimatorCreatesAContact()
    {
      _contactHelper.CreateContact();
    }

    [Then(@"the contact is created")]
    [Then(@"the edit contact is cancelled")]
    [Then(@"the delete contact is cancelled")]
    public void ThenTheContactIsCreated()
    {
      Contacts contacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[0];
      Assert.Equal(contacts.VisibleName, _contactsPage.NameDisplayedValue());
      Assert.Equal(contacts.VisibleEmail, _contactsPage.EmailDisplayedValue());
      Assert.Equal(contacts.VisibleCompany, _contactsPage.CompanyDisplayedValue());
      _contactHelper.DeleteAllContacts();
    }

    [When(@"the estimator deletes all contacts")]
    public void WhenTheEstimatorDeletesAllContacts()
    {
      _contactHelper.CreateContact();
      _contactHelper.DeleteAllContacts();
    }

    [Then(@"all the contacts are deleted")]
    [Then(@"the create contact is cancelled")]
    public void ThenAllTheContactsAreDeleted()
    {
      Assert.Equal("There are no contacts to display. Create a contact by pressing the \"Create Contact\" button.", _contactsPage.NoItemsMessageValue());
    }

    [When(@"the estimator edits a contact")]
    public void WhenTheEstimatorEditAContact()
    {
      _contactHelper.CreateContact();
      _contactHelper.UpdateContact();
    }

    [Then(@"the contact is edited")]
    public void ThenTheContactAreEdited()
    {
      Contacts updatedContacts = JsonConvert.DeserializeObject<List<Contacts>>(File.ReadAllText(@"TestData/Contacts.json"))[1];
      Assert.Equal(updatedContacts.VisibleName, _contactsPage.NameDisplayedValue());
      Assert.Equal(updatedContacts.VisibleEmail, _contactsPage.EmailDisplayedValue());
      Assert.Equal(updatedContacts.VisibleCompany, _contactsPage.CompanyDisplayedValue());
      _contactHelper.DeleteAllContacts();
    }

    [When(@"the estimator cancels creates contact")]
    public void WhenTheEstimatorCancelsCreatesContact()
    {
      _contactHelper.CancelCreateContact();
    }

    [When(@"the estimator cancels edit contact")]
    public void WhenTheEstimatorCancelsEditContact()
    {
      _contactHelper.CreateContact();
      _contactHelper.CancelUpdateContact();
    }

    [When(@"the estimator cancels deletes contact")]
    public void WhenTheEstimatorCancelsDeletesContact()
    {
      _contactHelper.CreateContact();
      _contactHelper.CancelDeleteContact();
    }
  }
}
