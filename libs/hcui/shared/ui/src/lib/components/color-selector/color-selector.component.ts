import { Component, Input, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'mep-colorselector',
  templateUrl: './color-selector.component.html',
  styleUrls: ['./color-selector.component.scss'],
  standalone: false
})
export class ColorSelectorComponent {
  @Input() systemColor: string;

  @Output() selectedColor: EventEmitter<string> = new EventEmitter();

  colors = [
    '#6E0707',
    '#C97800',
    '#144707',
    '#000B69',
    '#45005F',
    '#DE1919',
    '#E9C700',
    '#5CCF3D',
    '#1264DB',
    '#CF2DEC',
    '#FB824F',
    '#C7E26A',
    '#34A98D',
    '#6491D2',
    '#CD9FFC'
  ];

  isPopupVisible = false;

  constructor() { }

  onContentReady(e) {
    const contentElement = e.component.content();
    contentElement.style.paddingTop = '9px';
    contentElement.style.paddingLeft = '28px';
  }

  showPalette() {
    this.isPopupVisible = true;
  }

  setColor(color: string) {
    this.systemColor = color;
    this.isPopupVisible = false;
    this.selectedColor.emit(color);
  }

  getNextAvailableColor(usedColors: Array<string>) {
    return this.colors.find(color => !usedColors.includes(color)) || this.colors[0];
  }
}