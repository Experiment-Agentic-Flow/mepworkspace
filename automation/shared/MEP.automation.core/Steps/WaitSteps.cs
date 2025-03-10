using MEP.automation.core;
using MEP.automation.core.Helpers;
using OpenQA.Selenium;
using TechTalk.SpecFlow;
using Xunit;
using System.Threading;

namespace MEP.automation.core.Steps
{
    [Binding]
    public class WaitSteps
    {
        private readonly WaitHelper _waitHelper;
        private readonly WebDriverManager _webDriverManager;

        public WaitSteps(WebDriverManager webDriverManager)
        {
            _webDriverManager = webDriverManager;
            _waitHelper = new WaitHelper(_webDriverManager);
        }

        [Given(@"I wait for element '(.*)' to be visible")]
        public void GivenIWaitForElementToBeVisible(string locator)
        {
            _waitHelper.WaitUntilElementIsVisible(By.CssSelector(locator));
        }

        [Given(@"I wait for element '(.*)' to be clickable")]
        public void GivenIWaitForElementToBeClickable(string locator)
        {
            _waitHelper.WaitUntilElementIsClickable(By.CssSelector(locator));
        }

        [Given(@"I wait for element '(.*)' to be invisible")]
        public void GivenIWaitForElementToBeInvisible(string locator)
        {
            _waitHelper.WaitUntilElementIsInvisible(By.CssSelector(locator));
        }

        [Given(@"I wait for element '(.*)' to exist")]
        public void GivenIWaitForElementToExist(string locator)
        {
            _waitHelper.WaitUntilElementExists(By.CssSelector(locator));
        }

        [Given(@"I wait for text '(.*)' to be present in element '(.*)'")]
        public void GivenIWaitForTextToBePresentInElement(string text, string locator)
        {
            _waitHelper.WaitUntilTextIsPresentInElementLocated(By.CssSelector(locator), text);
        }

        [Given(@"I wait for URL to contain '(.*)'")]
        public void GivenIWaitForUrlToContain(string urlText)
        {
            _waitHelper.WaitUntilUrlContains(urlText);
        }

        [Given(@"I wait for element count of '(.*)' to be (.*)")]
        public void GivenIWaitForElementCountToBe(string locator, int expectedCount)
        {
            _waitHelper.WaitUntilCountIs(By.CssSelector(locator), expectedCount);
        }

        [Given(@"I wait for element count of '(.*)' to change from (.*)")]
        public void GivenIWaitForElementCountToChange(string locator, int currentCount)
        {
            _waitHelper.WaitUntilCountChanges(By.CssSelector(locator), currentCount);
        }

        [Given(@"I wait for element '(.*)' attribute '(.*)' to not be '(.*)'")]
        public void GivenIWaitForElementAttributeToNotBe(string locator, string attribute, string value)
        {
            _waitHelper.WaitUntilElementAttributeValueIsNotEqual(By.CssSelector(locator), attribute, value);
        }

        [Given(@"I wait for element with text '(.*)' to be clickable in '(.*)'")]
        public void GivenIWaitForElementWithTextToBeClickable(string exactText, string locator)
        {
            _waitHelper.WaitUntilElementWithEqualTextIsClickable(By.CssSelector(locator), exactText);
        }

        [Given(@"I wait for all elements in '(.*)' to be visible")]
        public void GivenIWaitForAllElementsToBeVisible(string locator)
        {
            _waitHelper.WaitUntilAllElementsAreVisible(By.CssSelector(locator));
        }

        [Given(@"I wait for all elements in '(.*)' to be present")]
        public void GivenIWaitForAllElementsToBePresent(string locator)
        {
            _waitHelper.WaitUntilAllElementsArePresent(By.CssSelector(locator));
        }

        [Given(@"I wait for (.*) milliseconds")]
        public void GivenIWaitForMilliseconds(int milliseconds)
        {
            Thread.Sleep(milliseconds);
        }

        [Given(@"I take a (.*) power nap")]
        public void GivenITakeAPowerNap(string size)
        {
            _waitHelper.PowerNap(size);
        }
    }
} 