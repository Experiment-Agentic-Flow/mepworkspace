import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-itemmanagermodal',
  templateUrl: './itemmanagermodal.component.html',
  styleUrls: ['./itemmanagermodal.component.scss']
})
export class ItemManagerModalComponent implements OnInit {

  @Input() data: any;

  constructor() { 

  }

  ngOnInit() {
    
  }

}
