
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { CableEntity, ViewCable } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { CommonModule } from '@angular/common';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { applyCableChanges, getCableOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { Observable } from 'rxjs';
import { TRANSLOCO_MISSING_HANDLER, TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { loader, } from '../../transloco.scope';
import { ElectricalDomainTransLocoMissingHandler } from '../../transloco.missing.handler';

defineCustomElements();

@Component({
  selector: 'mep-cable',
  imports: [CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    RouterModule,
    TranslocoDirective
  ],
  standalone: true,
  templateUrl: './cable.component.html',
  styleUrls: ['./cable.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    provideTranslocoScope({
      scope: 'cable',
      loader: loader,
    }),
    {
      provide: TRANSLOCO_MISSING_HANDLER,
      useClass: ElectricalDomainTransLocoMissingHandler
    }
  ]
})

export class CableComponent implements OnInit {

  projectId: string;
  cableId: string;
  cable: ViewCable;
  isLoaded$: Observable<boolean>;
  isApplying$: Observable<boolean>;
  isApplyEnabled$: Observable<boolean>;
  lang: string;

  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>, route: ActivatedRoute, translocoService: TranslocoService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.cableId = route.snapshot.paramMap.get('cableId') ?? '';
    this.lang = route.snapshot.queryParamMap.get('lang') ?? 'en';
    this.cable = {} as ViewCable;
    this.isLoaded$ = cableFacade.isLoaded$;
    this.isApplying$ = cableFacade.applying$;
    this.isApplyEnabled$ = cableFacade.applyEnabled$;

    translocoService.setFallbackLangForMissingTranslation({fallbackLang: 'en'});
    translocoService.setDefaultLang('en');
    if(!translocoService.isLang(this.lang)){
      console.log("Language does not exist:", this.lang);
      this.lang = 'en';
    }
    translocoService.setActiveLang(this.lang);
    
  }

  ngOnInit(): void {
    console.log('InitializeCable Params:' + 'ProjectId:', this.projectId + ' CableId:' + this.cableId + 'lang:' + this.lang);
    this.initializeCable(this.projectId, this.cableId);
  }


  initializeCable(prjId: string, cableId: string): void {
    this.store.dispatch(getCableOptions({ projectId: prjId, cableId: cableId, lang: this.lang}));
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