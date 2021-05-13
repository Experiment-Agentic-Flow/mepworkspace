import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { getBrowserCultureLang } from '@ngneat/transloco';
import { dxToolbarItem } from 'devextreme/ui/toolbar';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './mep-toolbar.component.html',
  styleUrls: ['./mep-toolbar.component.scss']
})
export class MepToolbarComponent implements OnInit {

  browserLang: string;
  defaultVisible = false;
  @Input() itemSelected: boolean;
  @Input() createButtonText: string;
  @Input() toolbarHeight: string;
  @Input() toolbarItems:dxToolbarItem[];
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
