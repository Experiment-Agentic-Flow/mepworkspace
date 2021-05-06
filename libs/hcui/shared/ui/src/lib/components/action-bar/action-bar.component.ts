import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-action-bar',
  templateUrl: './action-bar.component.html',
  styleUrls: ['./action-bar.component.scss']
})
export class ActionBarComponent implements OnInit {

  @Input() showEdit: boolean;
  @Input() showDelete: boolean;
  @Input() showCreate: boolean;
  @Input() createButtonText: string;


  constructor() { }

  ngOnInit(): void {
  }

}
