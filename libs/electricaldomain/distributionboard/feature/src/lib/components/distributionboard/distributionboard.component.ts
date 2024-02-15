import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'mep-distributionboard',
  standalone: true,
  imports: [CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    RouterModule],
  templateUrl: './distributionboard.component.html',
  styleUrls: ['./distributionboard.component.scss'],
})
export class DistributionboardComponent {}
