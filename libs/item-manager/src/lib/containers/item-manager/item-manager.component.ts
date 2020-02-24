import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-item-manager',
  templateUrl: './item-manager.component.html',
  styleUrls: ['./item-manager.component.scss']
})
export class ItemManagerComponent implements OnInit {

  itemManager: any;

  constructor(private translocoService: TranslocoService) {
    this.itemManager = translocoService.translateObject('itemManager');
   }

  ngOnInit() {
  }

}
