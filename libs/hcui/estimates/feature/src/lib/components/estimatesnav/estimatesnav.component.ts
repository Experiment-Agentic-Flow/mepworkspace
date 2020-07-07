import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-estimatesnav',
  templateUrl: './estimatesnav.component.html',
  styleUrls: ['./estimatesnav.component.scss']
})
export class EstimatesnavComponent implements OnInit {

  menuData: any[];
  constructor(private router: Router) { }

  onClick(e: any) {
    this.router.navigate([e.itemData.link]);
  }

  ngOnInit() {
    this.menuData =
      [
        {text: "Create Estimate", link: "/estimates"},
        {text: "View Estimates", link: "estimates/view"}
        // { text: "Create Job", link: "/estimates/job"},
        // { text: "View Job", link: "/estimatess/view"}
      ];
  }
}
