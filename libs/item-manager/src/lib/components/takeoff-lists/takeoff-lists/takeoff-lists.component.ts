import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-takeoff-lists',
  templateUrl: './takeoff-lists.component.html',
  styleUrls: ['./takeoff-lists.component.scss']
})
export class TakeoffListsContentComponent implements OnInit {
  @Input() displayProperty: string;
  @Input() items: any[];
  @Input() icon: string;

  constructor() {
    
  }

  ngOnInit() {
  }
}
