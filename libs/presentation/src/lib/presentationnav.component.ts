import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'mep-presentationnav',
  templateUrl: './presentationnav.component.html',
  styleUrls: ['./presentationnav.component.scss']
})

export class PresentationavComponent implements OnInit {

  menuData: any[];
  constructor(private router: Router) {
  this.menuData = [{
    text: "Configure Takeoff", link: "/presentation/configure", 
    //icon: '/Content/images/doc/15_2/PhoneJS/menus/VSIntegration.png'
  }, {
    text: "Manage Takeoff", link: "/presentation/view"
  }];
  // default landing tab
  //this.router.navigate(["/presentation/configure"]);
  }

  onClick(e: any) {
    this.router.navigate([e.itemData.link]);
  }

  ngOnInit() {
  }
}
