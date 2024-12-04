import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import {
  LoadEntity,
  LoadFacade,
  ViewLoad,
  applyLoadChanges,
  getLoadOptions,
} from '@hcworkspace/electricaldomain/load/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { Observable, of } from 'rxjs';
import { loader } from '../../transloco.scope';

defineCustomElements();
@Component({
  selector: 'mep-load',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    RouterModule,
    MatDividerModule,
    TranslocoDirective,
  ],
  templateUrl: './load.component.html',
  styleUrls: ['./load.component.scss', '../../../../../../common/styles/common.styles.scss'],
  providers: [
    provideTranslocoScope({
      scope: 'load',
      loader: loader,
    }),
    { provide: LoadFacade },
  ],
})
export class LoadComponent implements OnInit {
  public loadId: string;
  public projectId: string;
  isLoaded$: Observable<boolean>;
  load: ViewLoad;
  loadEntity: LoadEntity;
  loaded: boolean;

  constructor(
    private loadFacade: LoadFacade,
    private readonly store: Store<LoadEntity>,
    private route: ActivatedRoute,
    translocoService: TranslocoService
  ) {
    this.loadId = route.snapshot.paramMap.get('loadId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.isLoaded$ = of(false);
    this.loaded = false;
    this.load = {} as ViewLoad;
    this.loadEntity = {} as LoadEntity;

    let defaultLang = 'en';
    translocoService.setDefaultLang(defaultLang);
    translocoService.setFallbackLangForMissingTranslation({ fallbackLang: defaultLang });

    let lang = route.snapshot.queryParamMap.get('lang') ?? defaultLang;

    if (!translocoService.isLang(lang)) {
      console.log('Language does not exist:', lang);
      lang = defaultLang;
    }

    translocoService.setActiveLang(lang);
    console.log('Load Language set to: ', translocoService.getActiveLang());
  }

  ngOnInit(): void {
    this.loadFacade.isLoaded$.pipe().subscribe((isloaded) => (this.loaded = isloaded));
    this.route.params.subscribe((routeParams) => {
      this.isLoaded$ = this.loadFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.loadId = routeParams['loadId'];
      console.log('InitializeLoad Params:' + 'ProjectId:', this.projectId + ' LoadId:' + this.loadId);
      this.initializeLoad(this.projectId, this.loadId);
    });
  }

  initializeLoad(prjId: string, ldId: string): void {
    this.store.dispatch(getLoadOptions({ projectId: prjId, loadId: ldId }));
    this.loadFacade.fetchedLoad$.pipe().subscribe((load) => {
      console.log('%cIn onFetchedLoad$.pipe()', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.load = load;
      }
    });
  }

  saveLoad(projectId: string, loadId: string, load: ViewLoad): void {
    this.store.dispatch(applyLoadChanges({ projectId: projectId, loadId: loadId, load: load }));
    console.log(load);
  }
}
