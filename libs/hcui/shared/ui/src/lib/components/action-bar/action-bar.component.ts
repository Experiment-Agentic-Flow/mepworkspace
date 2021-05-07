import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import notify from 'devextreme/ui/notify';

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
  @Input() toolbarHeight: string;
  @Output() itemClicked = new EventEmitter();


  constructor() { }

  ngOnInit(): void {
  }

  onItemClicked(e){
    console.log(e);
    this.itemClicked.emit();
  }

}
