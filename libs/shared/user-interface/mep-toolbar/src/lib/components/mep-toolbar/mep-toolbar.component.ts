import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { getBrowserCultureLang } from '@jsverse/transloco';
import { dxToolbarItem } from 'devextreme/ui/toolbar';

@Component({
  selector: 'mep-toolbar',
  templateUrl: './mep-toolbar.component.html',
  styleUrls: ['./mep-toolbar.component.scss'],
  standalone: false
})
export class MepToolbarComponent implements OnInit {

  @Input() toolbarHeight: string;
  @Input() toolbarItems:dxToolbarItem[];
  @Output() actionItemClicked: EventEmitter<any> = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
  }

  onToolbarItemClicked(e){   
    this.actionItemClicked.emit(e);
  }

}
