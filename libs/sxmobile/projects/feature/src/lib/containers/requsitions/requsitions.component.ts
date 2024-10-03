import { Component } from '@angular/core';

@Component({
  selector: 'mep-requsitions',
  templateUrl: './requsitions.component.html',
  styleUrl: './requsitions.component.scss',
})
export class RequsitionsComponent {
  showSpinner: boolean;
  tabs = [
    {
      id: 1,
      label: 'Submitted',
    },
    {
      id: 2,
      label: 'Approved',
    },
    {
      id: 3,
      label: 'Rejected',
    },
  ];

  activeTabId: number = 1;

  onTabChange(index: number) {
    this.activeTabId = index;
  }
}
