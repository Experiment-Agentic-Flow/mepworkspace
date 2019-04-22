import { element, by } from "protractor";

export class Libraries {
    librariesHeader = element(by.id("title-header-text"));
    newLibraryButton = element(by.css("button[class='dropdown-toggle d-flex flex-row text-button primary-button'][id='Button']"));
    newLibraryDropDownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
    newLibraryDropDownListItems = element.all(by.className("dropdown-item useEllipses"))
    importExistingCostLibrary = element(by.linkText("Import Existing Cost Library"));
    startFromScratchOption = element(by.linkText("Start from Scratch"));
    costLibrarySectionHeader = element(by.id("section-title"));
    defaultCardTitle = element(by.id("default-cost-library-card-name"));
    defaultCardOwnerName = element(by.id("cost-libraries-card-owner-info"))
    defaultCostLibraryCard = element(by.id("default-cost-library-card-name"));
    librariesItems = element.all(by.className("cost-library-card mr-3"));
}