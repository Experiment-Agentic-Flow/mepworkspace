import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-parentnav',
  templateUrl: './parentnav.component.html',
  styleUrls: ['./parentnav.component.scss']
})
export class ParentnavComponent  implements OnInit {

  menuData: any[];
  constructor(private router: Router) {
  this.menuData = [{
    text: "Estimates", link: "/estimate" 
  }, {
    //todo: wire this
    text: "Item Database", link: ""
  }];

 
  }

  onClick(e: any) {
    this.router.navigate([e.itemData.link]);
  }

  ngOnInit() {
  }
}