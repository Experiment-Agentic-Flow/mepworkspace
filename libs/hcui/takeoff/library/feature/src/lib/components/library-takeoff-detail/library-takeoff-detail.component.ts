import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { LibraryTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-library-takeoff-detail',
  templateUrl: './library-takeoff-detail.component.html',
  styleUrls: ['./library-takeoff-detail.component.scss'],
  providers: [LibraryTakeoffDetailFacade]
})
export class LibraryTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  availableSizes$: Observable<string[]>;

  constructor(private libraryTakeoffDetailFacade: LibraryTakeoffDetailFacade, private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.updateTakeoffOnFormEdits();

    this.availableSizes$ = this.libraryTakeoffDetailFacade.availableSizes$;

    this.libraryTakeoffDetailFacade.selectedSize$.pipe(takeUntil(this.isDestroyed$)).subscribe((selectedSize) => {
      this.takeoffForm.controls.size.setValue(selectedSize, { emitEvent: false });
    });

    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('size', new FormControl<string>(''));
  }

  private updateTakeoffOnFormEdits() {
    this.takeoffForm.controls.size.valueChanges
      .pipe(
        // Adding filter condition here but the issue lies upstream as the component should not be firing a change event.
        // This change wil be removed as part of HON-22729.
        filter((size) => !!size),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((size) => {
        this.libraryTakeoffDetailFacade.sizeSelected(size);
      });
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
