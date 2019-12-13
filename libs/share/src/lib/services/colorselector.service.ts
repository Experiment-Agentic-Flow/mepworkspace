import { Injectable } from '@angular/core';

@Injectable()
export class ColorSelectorService {

  public colors: string[];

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

  getColorList() {
    return this.colors;
  }

  getNextAvailableColor(usedColors : Array<string>) {

    this.colors.forEach(availableColor => {
      if (!usedColors.includes(availableColor))  {
        return availableColor;
      }
    });

    return this.colors[0];
  }
}
