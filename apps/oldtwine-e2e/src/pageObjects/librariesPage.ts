import { element, by } from "protractor";

export class Libraries {
    librariesHeader = element(by.id("section-title"));
    newLibraryButton = element(by.css("button[id='triggerId']"));
    newLibraryDropDownList = element(by.className("dropdown-menu dropdown-menu-right show"));
    startFromScratchOption = element(by.linkText("Start from Scratch"));
    placeholderButton = element(by.className("btn btn-default"))
}