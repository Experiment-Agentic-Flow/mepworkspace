import { browser } from "protractor";

export async function pageScrollBottom() {

  browser.executeScript('window.scrollTo(0,document.documentElement.scrollHeight)');

};

export async function pageScrollTop() {

  browser.executeScript('window.scrollTo(document.documentElement.scrollHeight,0)');

};