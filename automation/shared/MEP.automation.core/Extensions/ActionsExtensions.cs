using OpenQA.Selenium;
using OpenQA.Selenium.Interactions;

namespace MEP.automation.core.Extensions
{
  public static class ActionsExtensions
  {
    public static Actions MoveToElementFromTopLeft(this Actions actions, IWebElement webElement, int xFromLeft, int yFromTop)
    {
      var width = webElement.Size.Width;
      var height = webElement.Size.Height;
      actions.MoveToElement(webElement, xFromLeft - width / 2, yFromTop - height / 2);
      return actions;
    }
  }
}
