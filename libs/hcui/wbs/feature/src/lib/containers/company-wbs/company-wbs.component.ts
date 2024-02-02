import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsGridComponent } from '@hcworkspace/shared/estimating/wbs/feature';

@Component({
  selector: 'mep-company-wbs',
  standalone: true,
  imports: [CommonModule, WbsGridComponent],
  templateUrl: './company-wbs.component.html',
  styleUrls: ['./company-wbs.component.scss'],
})
export class CompanyWbsComponent {}
