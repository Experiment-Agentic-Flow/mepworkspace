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
  this.menuData = [{
    text: "Create Estimate", link: "/estimate/create" 
  }, {
    text: "Create Job", link: "/estimate/job"
  }];

  this.router.navigate(["/estimate/create"]);
  }

  onClick(e: any) {
    this.router.navigate([e.itemData.link]);
  }

  ngOnInit() {
  }
}
