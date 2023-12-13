
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, ViewChild } from '@angular/core';
import { Store } from '@ngrx/store';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CableEntity, ViewCable } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { applyCableChanges, getCableOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable, of } from 'rxjs';

defineCustomElements();

@Component({
  selector: 'mep-cable',
  imports: [CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    RouterModule],
  standalone: true,
  templateUrl: './cable.component.html',
  styleUrls: ['./cable.component.scss', '../../../../../../common/styles/common.styles.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})

export class CableComponent implements OnInit {

  projectId: string;
  cableId: string;
  cable: ViewCable;
  isLoaded$: Observable<boolean>;
  isApplying$: Observable<boolean>;
  isApplyEnabled$: Observable<boolean>;

  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>, private route: ActivatedRoute) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.cableId = route.snapshot.paramMap.get('cableId') ?? '';
    this.cable = {} as ViewCable;
    this.isLoaded$ = cableFacade.isLoaded$;
    this.isApplying$ = cableFacade.applying$;
    this.isApplyEnabled$ = cableFacade.applyEnabled$;
  }

  ngOnInit(): void {
    console.log('InitializeLoad Params:' + 'ProjectId:', this.projectId + ' CableId:' + this.cableId);
    this.initializeCable(this.projectId, this.cableId);
  }


  initializeCable(prjId: string, cableId: string): void {
    this.store.dispatch(getCableOptions({ projectId: prjId, cableId: cableId }));
    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      if (cable !== null && cable !== undefined) {
        this.cable = cable;
      }
    }));
  }

  saveCable(projectId: string, cableId: string, cable: ViewCable): void {
    console.log("Saving cable..")
    console.log(cable);
    this.store.dispatch(applyCableChanges({ projectId: projectId, cableId: cableId, cable: cable }));
  }

}