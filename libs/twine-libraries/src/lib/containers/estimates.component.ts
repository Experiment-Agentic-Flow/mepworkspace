import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DropdownItem } from '../common/BaseDropdown';
import { LocalizationManager } from '../common/localization/LocalizationManager';

// TODO: Unit tests
@Component({
  selector: 'hcworkspace-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.css']
})
export class EstimatesComponent {
  menuItems: DropdownItem[] = [];
  // TODO: Estimate and client
  estimates: {id: string, name: string, owner: string, lastModified: string}[];
  
  constructor(private readonly router: Router){}

  ngOnInit() {
    this.estimates = [
      {id: "1", name: "Estimate 1", owner: "Joe Estimator", lastModified: "21 August 2019"},
      {id: "2", name: "Estimate 2", owner: "Joe Estimator", lastModified: "18 August 2019"},
      {id: "12345", name: "Sample Estimate", owner: "Trimble Inc", lastModified: "03 August 2019"}
    ];

    const menuItem = new DropdownItem(LocalizationManager.getElementText('Generic_Delete'));
    this.menuItems.push(menuItem);
  }

  navigateToEstimate(id: string){
    this.router.navigate([`/estimates/${id}`]);
  }

  showPopup(){
    alert("TODO: Modal dialog to create estimate");
  }

  moreClicked(id: string) {
    alert(`TODO: Delete estimate ${id}`)
  }
}
