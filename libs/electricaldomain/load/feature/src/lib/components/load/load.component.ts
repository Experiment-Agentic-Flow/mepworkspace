import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatDividerModule } from '@angular/material/divider';
import { LoadEntity, LoadFacade, ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

defineCustomElements();
@Component({
  selector: 'mep-load',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [CommonModule , MatDividerModule , MatSidenavModule , MatListModule, RouterModule , MatToolbarModule],
  templateUrl: './load.component.html',
  styleUrls: ['./load.component.scss'],
  providers: [{ provide: LoadFacade }]
})
export class LoadComponent {
  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>, private route:ActivatedRoute) {
    // this.load$ = {} as Observable<ViewLoad>;
  }
}


