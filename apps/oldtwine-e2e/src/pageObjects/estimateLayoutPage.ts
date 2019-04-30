import { by, element } from 'protractor';

export class EstimateLayoutPage {
    estimates = element(by.css(" span[class='text-title']"));
    addButton = element(by.css("mat-icon[class='flexColumnStatic mat-icon add-icon mat-icon-no-color']"));
    estimateOption = element(by.id("bsdropdown-noroute-item-Estimate"));
}