import { Component, Input, OnInit } from '@angular/core';
import {getBrowserCultureLang } from '@ngneat/transloco';

@Component({
  selector: 'mep-begin-your-search',
  templateUrl: './begin-your-search.component.html',
  styleUrls: ['./begin-your-search.component.scss']
})
export class BeginYourSearchComponent implements OnInit {

  @Input() title: String;
  @Input() message: String;

  browserLang: string;
  _getBrowserCultureLang = getBrowserCultureLang;

  constructor() { }

  ngOnInit() {
    this.browserLang = this._getBrowserCultureLang();
  }

}
