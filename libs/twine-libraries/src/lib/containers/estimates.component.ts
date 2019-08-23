import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DropdownItem } from '../common/BaseDropdown';
import { LocalizationManager } from '../common/localization/LocalizationManager';
import { TextInputLogic } from '../common/textinput/TextInputLogic';

// TODO: Add unit tests AND make them work w/ $
@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css', '../common/modals/bs-modal.css']
})
export class EstimatesComponent {
  menuItems: DropdownItem[] = [];
  // TODO: Domain models and clients
  estimates: {id: string, name: string, owner: string, lastModified: string}[];
  units: {id: string, name: string}[];
  
  cancelText: string;
  createText: string;
  createEstimateText: string;

  name: TextInputLogic = new TextInputLogic();
  size: TextInputLogic = new TextInputLogic();
  unitId: string;

  constructor(private readonly router: Router){
    // TODO: Validators
  }

  ngOnInit() {
    this.estimates = [
      {id: "1", name: "Estimate 1", owner: "Joe Estimator", lastModified: "21 August 2019"},
      {id: "2", name: "Estimate 2", owner: "Joe Estimator", lastModified: "18 August 2019"},
      {id: "12345", name: "Sample Estimate", owner: "Trimble Inc", lastModified: "03 August 2019"}
    ];

    this.units = [
      {id: "1", name: "Square Feet (GSF)"}
      //,{id: "2", name: "Square Meeter (SM)"}
    ];
    this.unitId = this.units[0].id;

    const menuItem = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    this.menuItems.push(menuItem);

    this.cancelText = LocalizationManager.getElementText('Generic_Cancel');
    this.createText = LocalizationManager.getElementText('Generic_Create');
    this.createEstimateText = LocalizationManager.getElementText('Create_Estimate');
  }

  unitChanged(id: string) {
    this.unitId = id;
  }

  showPopup(){
    $("#popup").show();
  }

  onCancel() {
    $("#popup").hide();
    this.name.setInitialValue("");
    this.size.setInitialValue("");
    this.unitId = this.units[0].id;
  }

  onOk() {
    alert(`TODO: Create estimate: ${this.name.value}, size=${this.size.value}, unitId=${this.unitId}`);
    this.onCancel();
  }

  get okDisabled() {
    return !this.name.hasValue || this.name.hasError;
  }

  navigateToEstimate(id: string){
    this.router.navigate([`/estimates/${id}`]);
  }

  moreClicked(id: string) {
    const estimate = this.estimates.mustFind(est => est.id === id);
    this.estimates.remove(estimate);
    alert(`TODO: Delete estimate ${id} on server`)
  }
}
