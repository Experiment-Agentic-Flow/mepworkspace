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
    this.colors.push('red');
    this.colors.push('blue');
    this.colors.push('purple');
    this.colors.push('orange');
    this.colors.push('gray');
    this.colors.push('lime');
    this.colors.push('pink');
    this.colors.push('yellow');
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
