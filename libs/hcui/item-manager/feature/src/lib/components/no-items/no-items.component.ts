import { Component, Input, OnInit } from '@angular/core';
import { TranslocoService, getBrowserCultureLang } from '@ngneat/transloco';

@Component({
  selector: 'mep-no-items',
  templateUrl: './no-items.component.html',
  styleUrls: ['./no-items.component.scss']
})
export class NoItemsComponent implements OnInit {

  @Input() message: string;
  browserLang: string;
  _getBrowserCultureLang = getBrowserCultureLang;

  constructor(private translocoService: TranslocoService) { }

  ngOnInit() {
    this.browserLang = this._getBrowserCultureLang();
  }

}
