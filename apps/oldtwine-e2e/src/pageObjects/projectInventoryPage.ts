import { by, element } from 'protractor';

export class ProjectInventory {
    projectInventoryCrumb = element(by.css("div[class='crumb-title']"));
    estimateFolder = element(by.css("span[title='Estimates']"));
}