import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-library-takeoff-detail',
  templateUrl: './library-takeoff-detail.component.html',
  styleUrls: ['./library-takeoff-detail.component.scss'],
})
export class LibraryTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  isDestroyed$ = new Subject();
  takeoff: ActiveTakeoff;

  constructor(
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {}

  ngOnInit(): void {
    this.takeoffForm.addControl('sizes', new FormControl<string[]>([]));

    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoff = activeTakeoff;
    });

    this.libraryTakeoffFacade.availableSizes$.pipe(takeUntil(this.isDestroyed$)).subscribe((sizes) => {
      this.takeoffForm.controls.sizes.setValue(sizes);
    });
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
