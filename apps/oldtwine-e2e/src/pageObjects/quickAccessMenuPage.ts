import { element, by } from 'protractor'

let quickaccessdropdown = require('../testData/quickAccessMenuData.json')
let expdditems = quickaccessdropdown.quickAccessDropdown;


export class QuickAccessMenu {
    dropdownmenu = element(by.css("div [class='dropdown-toggle flexColumnContainer text-button primary-button']"));
    dropdownoptions = element(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show']"));
    dropdownitems = element.all(by.css("ul[class='dropdown-menu dropdown-list dropdown-menu-right show'] li a"));
    project = element(by.id("bsdropdown-route-item-Project"));
    estimate = element(by.id("bsdropdown-route-item-Estimate"));

}