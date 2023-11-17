import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadFacade, LoadEntity, ViewLoad } from '@hcworkspace/electricaldomain/load/data-access';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { LoadTypeComponent } from "../load-type/load-type.component";
import { LoadLoadingComponent } from '../load-loading/load-loading.component';
import { LoadPhaseComponent } from "../load-phase/load-phase.component";

@Component({
    selector: 'mep-load-details',
    standalone: true,
    templateUrl: './load-details.component.html',
    styleUrls: ['./load-details.component.scss', '../../../../../../common/styles/common.styles.scss'],
    imports: [
        CommonModule,
        LoadTypeComponent,
        LoadLoadingComponent,
        LoadPhaseComponent
    ]
})
export class LoadDetailsComponent implements OnInit {
  load$: Observable<ViewLoad | undefined | null>;
  constructor(private readonly loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.load$ = {} as Observable<ViewLoad>;
  }

  ngOnInit(): void {
    if (this.loadFacade.fetchedLoad$ !== null && this.loadFacade.fetchedLoad$ !== undefined) {
      this.load$ = this.loadFacade.fetchedLoad$;
    }
  }
}
