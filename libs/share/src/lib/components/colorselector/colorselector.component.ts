import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import {ColorSelectorService} from '../../services/colorselector.service';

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

  constructor(private colorSelectorService: ColorSelectorService) {
    this.colors = this.colorSelectorService.getColorList();
  }

  ngOnInit() {   
    
  }

  showPalette() {
    this.isPopupVisible = true;
  }

  setColor(color: string) {
    this.systemColor = color;
    this.isPopupVisible = false;
    this.selectedColor.emit(color);
  }
}
