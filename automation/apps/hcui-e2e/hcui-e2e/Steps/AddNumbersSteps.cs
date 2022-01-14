using hcui_e2e.Pages;
using System;
using TechTalk.SpecFlow;
using Xunit;

namespace hcui_e2e.Steps
{
    [Binding]
    public class AddNumbersSteps
    {
        public AddNumbersPage addNumbersPage = new AddNumbersPage();

        [Given(@"the first number is (.*)")]
        public void GivenTheFirstNumberIs(int firstNumber)
        {
            addNumbersPage.FirstNumber = firstNumber;
        }
        
        [Given(@"the second number is (.*)")]
        public void GivenTheSecondNumberIs(int secondNumber)
        {
            addNumbersPage.SecondNumber = secondNumber;
    }
        
        [When(@"the two numbers are added")]
        public void WhenTheTwoNumbersAreAdded()
        {
            addNumbersPage.Calculate();
        }
        
        [Then(@"the result should be (.*)")]
        public void ThenTheResultShouldBe(int result)
        {
          Assert.Equal(result, addNumbersPage.Result);
        }
    }
}
