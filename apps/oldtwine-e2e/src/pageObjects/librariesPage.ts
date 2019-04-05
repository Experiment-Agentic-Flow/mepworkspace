import { element, by } from "protractor";

export class Libraries {
    librariesHeader = element(by.id("libraries-title"));
    newLibraryButton = element(by.css("button[id='triggerId']"));
    newLibraryDropDownList = element(by.className("dropdown-menu show"));
    startFromScratchOption = element(by.linkText("Start from Scratch"));
    placeholderButton = element(by.className("btn btn-default"))
}