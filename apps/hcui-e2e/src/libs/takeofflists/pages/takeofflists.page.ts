import { browser, by } from "protractor";

export class TakeoffListsPage {
  takeoffLists = browser.element(by.id('Takeoff Lists'));
}