import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { CableEntity, ViewCable, CableEuroClassificationOptions } from "../../../../../data-access/src/lib/+state/cable.models";
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { getCableOptions } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable',
  templateUrl: './cable.component.html',
  styleUrls: ['./cable.component.scss'],
})
export class CableComponent implements OnInit {
  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>, private route: ActivatedRoute) {
    this.isLoaded$ = of(false);
    
    this.cable = {};
    this.cableEuroClassificationOptions = {} as CableEuroClassificationOptions;
  }

  isLoaded$: Observable<boolean>;
  cable: ViewCable;
  cableEuroClassificationOptions: CableEuroClassificationOptions | undefined;

  ngOnInit(): void {
    this.route.params.subscribe(routeParams => {
      this.isLoaded$ = this.cableFacade.isLoaded$;

      var projectId = routeParams['projectId'];
      var cableId = routeParams['cableId'];
      console.log('initializeCable Params:' + 'ProjectId: ' + projectId + ' CableId: ' + cableId);
      this.initializeCable(projectId, cableId);
    });
  }

  initializeCable(projectId: string, cableId: string): void {
    this.store.dispatch(getCableOptions({projectId: projectId, cableId: cableId}));
    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      console.log('%cIn onFetchedCable$.pipe()', 'background: black; color: LightGreen');

      if(cable !== null && cable !== undefined){
        this.cable = cable;
      }
    }));

    this.cableFacade.fetchedEuroClassificationOptions$.pipe().subscribe(cableEuroClassificationOpts => {
      console.log('%cIn fetchedEuroClassificationOptions$.pipe()', 'background: black; color: LightGreen');

      this.cableEuroClassificationOptions = cableEuroClassificationOpts
    });
  }
}