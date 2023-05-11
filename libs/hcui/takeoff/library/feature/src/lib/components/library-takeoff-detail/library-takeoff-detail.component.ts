import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-library-takeoff-detail',
  templateUrl: './library-takeoff-detail.component.html',
  styleUrls: ['./library-takeoff-detail.component.scss'],
})
export class LibraryTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  availableSizes$: Observable<string[]>;

  constructor(private libraryTakeoffFacade: LibraryTakeoffFacade, private sharedTakeoffFacade: SharedTakeoffFacade) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.updateTakeoffOnFormEdits();

    this.availableSizes$ = this.libraryTakeoffFacade.availableSizes$;

    this.libraryTakeoffFacade.selectedSize$.pipe(takeUntil(this.isDestroyed$)).subscribe((selectedSize) => {
      this.takeoffForm.controls.size.setValue(selectedSize, { emitEvent: false });
    });

    this.sharedTakeoffFacade.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('size', new FormControl<string>('', Validators.required));
  }

  private updateTakeoffOnFormEdits() {
    this.takeoffForm.controls.size.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((size) => {
      this.libraryTakeoffFacade.sizeSelected(size);
    });
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
