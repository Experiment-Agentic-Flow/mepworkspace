import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-colorselector',
  templateUrl: './colorselector.component.html',
  styleUrls: ['./colorselector.component.scss']
})
export class ColorselectorComponent implements OnInit {

  @Input() systemColor: string;

  isPopupVisible = false;
  constructor() { }

  ngOnInit() {
  }

  showPalette(event) {
    this.isPopupVisible = true;
  }

  showIcon(color: string) {
    if (color === this.systemColor)
      return true;
    else return false;
  }

  setColor(color: string) {
    this.systemColor = color;
    this.isPopupVisible = false;
  }
}
