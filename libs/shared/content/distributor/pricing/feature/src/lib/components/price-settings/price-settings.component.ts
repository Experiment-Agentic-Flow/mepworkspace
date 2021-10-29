import { Component, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-price-settings',
  templateUrl: './price-settings.component.html',
  styleUrls: ['./price-settings.component.scss'],
})
export class PriceSettingsComponent implements OnInit {
  constructor(private translocoService: TranslocoService) {}

  ngOnInit(): void {}
}
