import { Component, Input, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-item-type',
  templateUrl: './item-type.component.html',
  styleUrls: ['./item-type.component.scss']
})
export class ItemTypeComponent implements OnInit {
  
  @Input() selectedItemType: string;
  @Input() title: string;
  @Input() isDisabled: boolean;

  countTranslation: string;
  lengthTranslation: string;
  types = [];

  constructor(private translation: TranslocoService) {}

  ngOnInit(): void {
    this.countTranslation = this.translation.translate<string>('takeoff.countBased');
    this.lengthTranslation = this.translation.translate<string>('takeoff.lengthBased');
    this.types = [
      { value: 'count', label: this.countTranslation },
      { value: 'length', label: this.lengthTranslation }
    ];

    if(!this.selectedItemType) {
      this.selectedItemType = 'count';
    }
  }

}
