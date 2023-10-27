import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';

defineCustomElements();
@Component({
  selector: 'mep-load',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule , MatDividerModule , MatSidenavModule , MatListModule, RouterModule , MatToolbarModule],
  templateUrl: './load.component.html',
  styleUrls: ['./load.component.scss'],
})
export class LoadComponent {}import { MatDividerModule } from '@angular/material/divider';


