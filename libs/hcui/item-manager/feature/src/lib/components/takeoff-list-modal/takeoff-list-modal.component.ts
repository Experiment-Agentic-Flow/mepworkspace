import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-takeoff-list-modal',
  templateUrl: './takeoff-list-modal.component.html',
  styleUrls: ['./takeoff-list-modal.component.scss']
})
export class TakeoffListModalComponent implements OnInit {
  @Input() formData: any;
  @Input() industryList: [];
  
  constructor() { }

  ngOnInit(): void {
  }

}
