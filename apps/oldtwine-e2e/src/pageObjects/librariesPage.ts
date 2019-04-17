import { element, by } from "protractor";

export class Libraries {
    librariesHeader = element(by.id("title-header-text"));
    newLibraryButton = element(by.css("button[class='dropdown-toggle d-flex flex-row text-button primary-button'][id='Button']"));
    newLibraryDropDownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
    startFromScratchOption = element(by.linkText("Start from Scratch"));
    placeholderButton = element(by.className("btn btn-default"))
}