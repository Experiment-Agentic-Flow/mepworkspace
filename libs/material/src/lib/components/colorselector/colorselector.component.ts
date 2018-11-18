import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-colorselector',
  templateUrl: './colorselector.component.html',
  styleUrls: ['./colorselector.component.scss']
})
export class ColorselectorComponent implements OnInit {

  @Input() systemColor: string;
  @Output() selectedColor: EventEmitter<string>  = new EventEmitter();
  public colors : string[];

  isPopupVisible = false;

  constructor() { 
    this.colors = new Array<string>();
    this.colors.push('#ff0000');//red 
    this.colors.push('#0000ff');//blue 
    this.colors.push('#800080');//purple  
    this.colors.push('#ffa500');//orange 
    this.colors.push('#808080');//gray  
    this.colors.push('#00ff00');//lime 
    this.colors.push('#ffc0cb');//pink  
    this.colors.push('#ffff00');//yellow  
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
