import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { getBrowserCultureLang } from '@ngneat/transloco';

@Component({
  selector: 'mep-action-bar',
  templateUrl: './action-bar.component.html',
  styleUrls: ['./action-bar.component.scss']
})
export class ActionBarComponent implements OnInit {

  browserLang: string;
  defaultVisible = false;
  @Input() itemSelected: boolean;
  @Input() showEdit: boolean;
  @Input() showDelete: boolean;
  @Input() showCreate: boolean;
  @Input() createButtonText: string;
  @Input() toolbarHeight: string;
  @Output() actionItemClicked: EventEmitter<any> = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
    this.browserLang = getBrowserCultureLang();
  }

  onItemClicked(e){   
    this.actionItemClicked.emit(e);
  }

  onToolTipShowing(e) {
    console.log(e);
  }



}
