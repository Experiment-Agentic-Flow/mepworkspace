import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { defineCustomElements } from '@trimble-oss/modus-web-components/loader';
import { MatSidenav, MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatDividerModule } from '@angular/material/divider';
import { LoadEntity, LoadFacade, ViewLoad, getLoadOptions, updateLoad } from '@hcworkspace/electricaldomain/load/data-access';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';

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


export class LoadComponent implements OnInit {
  public loadId: string;
  public projectId: string;
  isLoaded$ : Observable<boolean>;
  load: ViewLoad;
  loadEntity: LoadEntity;

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>, private route:ActivatedRoute, private readonly router: Router) {
    this.loadId = route.snapshot.paramMap.get('loadId') ?? '';
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';    
    this.isLoaded$ = of(false);
    this.load = {} as ViewLoad;
    this.loadEntity = {} as LoadEntity;
  }
  

  ngOnInit(): void {
    this.route.params.subscribe(routeParams => {
      this.isLoaded$ = this.loadFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.loadId = routeParams['loadId'];
      console.log('InitializeLoad Params:' + 'ProjectId:', this.projectId + ' LoadId:' + this.loadId);
      this.initializeLoad(this.projectId, this.loadId);
    });
  }
  initializeLoad(prjId: string, ldId: string): void {
    this.store.dispatch(getLoadOptions({projectId: prjId, loadId: ldId}));
    this.loadFacade.fetchedLoad$.pipe().subscribe((load=> {
      console.log('%cIn onFetchedLoad$.pipe()', 'background: black; color: LightGreen');
      if(load !== null && load !== undefined){
        this.load = load;
      }
    }));
    
  }

  saveLoad(projectId: string, loadId: string, load: ViewLoad): void {
    this.store.dispatch(updateLoad({projectId: projectId, loadId: loadId, viewLoad: load}));
    console.log(load);
  }
}


