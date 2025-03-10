using System;
using TechTalk.SpecFlow;

namespace ecui_e2e
{
    [Binding]
    public class CostLibraryItemsStepDefinitions
    {
        [When(@"enters (.*) as the item part number")]
        public void WhenEntersAsTheItemPartNumber(int p0)
        {
            throw new PendingStepException();
        }
    }
}
