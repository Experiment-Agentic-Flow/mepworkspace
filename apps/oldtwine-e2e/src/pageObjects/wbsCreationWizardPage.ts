import { element, by } from 'protractor';


export class WBSCreationWizard {
    wizard1Header = element(by.id("wizard1-title"));
    escIcon = element(by.css("i[class='ticons ticons-content_close close-button']"));
    stepIndicator = element(by.id("wizard1-step-indicator"));
    stepIndicatorCircleIcon = element.all(by.css("circle[fill]"));
    nextButton = element(by.css("button[id='nextButton']"));
    nextButtonText = element(by.css("button[id='nextButton'] span"));
    escText = element(by.css("div[class='esc-text'][id='esc-text']"));
    createYourOwnText = element(by.id("create-wbs"));
    importExistingWBSTableText = element(by.id("existing-wbs"));
    createFromTemplateText = element(by.id("create-template"));
    createYourOwnRadioButton = element(by.css("i[class='ticons ticons-disabled flex-column']"));
    importExistingWBSTableRadioButton = element.all(by.css("i[class='ticons ticons-circle flex-column']")).get(1);
    createFromTemplateRadioButton = element.all(by.css("i[class='ticons ticons-circle flex-column']")).get(0);
    createYourOwnHintText = element(by.id("wbs-hierarchy"));
    importExistingWBSTableHintText = element(by.id("import-existing-wbs"));
    createFromTemplateHintText = element(by.id("wbs-template"));
}