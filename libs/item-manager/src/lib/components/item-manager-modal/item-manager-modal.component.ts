import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-item-manager-modal',
  templateUrl: './item-manager-modal.component.html',
  styleUrls: ['./item-manager-modal.component.scss']
})
export class ItemManagerModalComponent implements OnInit {

  @Input() data: any;

  constructor() { 

  }

  ngOnInit() {
    
  }

}
