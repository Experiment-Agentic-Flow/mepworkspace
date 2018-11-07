import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { DxMenuComponent } from 'devextreme-angular';
@Component({
  selector: 'mep-parentnav',
  templateUrl: './parentnav.component.html',
  styleUrls: ['./parentnav.component.scss']
})
export class ParentnavComponent implements OnInit {
  //@ViewChild(DxMenuComponent) hcMenuInstance: DxMenuComponent;
  menuData: any[];
  menuOptions: any[];
  // selectByClickChange(key) {
  //   //this.hcMenuInstance.instance.
  // }

  // onSelectionChanged(e: any) {
  //   e.itemElement.style.backgroundColor = "blue";
  //  // this.router.navigate([e.itemData.link]);
  // }

  constructor(private router: Router) {
  }

  onClick(e: any) {
    e.itemElement.selected = true;
    //const item = e.itemData;
    //e.itemelement[1].style.backgroundColor = "blue";
    //e.itemElement.style.backgroundColor = "red";
    this.router.navigate([e.itemData.link]);
  }

  ngOnInit() {
    this.menuData = [
    //  { text: "Estimate", link: "/estimates" },
      { text: "Drawing", link: "/drawings"  },
      //{ text: "Settings", link: "/settings"  },
      { text: "System", link: "/material"  },
      { text: "Takeoff", link: "/takeoff"  },
      { text: "Closeout", link: "/closeout"  },
    //  { text: "Item", link: "/presentation" },
   //   { text: "Account", link: "/account"  },
    ];
  }
}
