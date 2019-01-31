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
    this.colors.push('#E67E22 ');//light brown 
    this.colors.push('#E117CC ');//fuscia 
    this.colors.push('#1E8449');//pea green  
    this.colors.push('#7FB3D5');//slate blue 
    this.colors.push('#BA4A00 ');//dark brown  
    this.colors.push('#EBE1F9');//lilac 
    this.colors.push('#AAF0F5');//aqua/sky blue  
    this.colors.push('#DEF5AA');//mint green  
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
