import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-estimatenav',
  templateUrl: './estimatenav.component.html',
  styleUrls: ['./estimatenav.component.scss']
})

export class EstimatenavComponent implements OnInit {

  menuData: any[];
  constructor(private router: Router) {
  // this.menuData = 
  // [{
  //   text: "Create Estimate", link: "/estimate/create" }, 
  //   { text: "Create Job", link: "/estimate/job"},
  //   { text: "View Job", link: "/estimate/view"}
  // ];
  // default landing tab, the blank skate/helper page will not be the landing page
  // per drew: If they have a project skip this tab. 
  // The absence of projects would trigger showing this tab.
  //this.router.navigate(["/estimate/create"]);
  }

  onClick(e: any) {
    this.router.navigate([e.itemData.link]);
  }

  ngOnInit() {
    this.menuData = 
    [{
      text: "Create Estimate", link: "/estimates" }, 
      // { text: "Create Job", link: "/estimates/job"},
      // { text: "View Job", link: "/estimatess/view"}
    ];
  }
}
