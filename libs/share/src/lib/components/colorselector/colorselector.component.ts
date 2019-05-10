import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-colorselector',
  templateUrl: './colorselector.component.html',
  styleUrls: ['./colorselector.component.scss']
})
export class ColorselectorComponent implements OnInit {

  @Input() systemColor: string;
  @Output() selectedColor: EventEmitter<string> = new EventEmitter();
  public colors: string[];

  isPopupVisible = false;

  constructor() {
    this.colors = new Array<string>();
    this.colors.push('#6E0707');
    this.colors.push('#C97800');
    this.colors.push('#144707');
    this.colors.push('#000B69');
    this.colors.push('#45005F');
    this.colors.push('#DE1919');
    this.colors.push('#E9C700');
    this.colors.push('#5CCF3D');
    this.colors.push('#1264DB');
    this.colors.push('#CF2DEC');
    this.colors.push('#FB824F');
    this.colors.push('#C7E26A');
    this.colors.push('#34A98D');
    this.colors.push('#6491D2');
    this.colors.push('#CD9FFC');
  }

  ngOnInit() {
     
  }

  showPalette() {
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
    this.selectedColor.emit(color);
  }
}
