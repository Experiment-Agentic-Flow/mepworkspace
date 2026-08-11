import { ChangeDetectorRef, Component, inject, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { LibraryTakeoffDetailFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/core/model';
import { Observable, Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-library-takeoff-detail',
  templateUrl: './library-takeoff-detail.component.html',
  styleUrls: ['./library-takeoff-detail.component.scss'],
  providers: [LibraryTakeoffDetailFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LibraryTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;

  isDestroyed$ = new Subject<void>();
  takeoffDetail: ActiveTakeoff;
  availableSizes$: Observable<string[]>;
  isItemSizeRequired: boolean;
  private coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(
    private libraryTakeoffDetailFacade: LibraryTakeoffDetailFacade,
    private changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.setupTakeoffStream();
    this.updateTakeoffOnFormEdits();
    this.setupSizeStreams();
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('size', new FormControl<string>(''));
  }

  private updateTakeoffOnFormEdits() {
    this.takeoffForm.controls.size.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((size) => {
      this.libraryTakeoffDetailFacade.sizeSelected(size);
    });
  }

  private setupSizeStreams() {
    this.availableSizes$ = this.libraryTakeoffDetailFacade.availableSizes$;
    this.availableSizes$
      .pipe(
        takeUntil(this.isDestroyed$),
        filter((availableSizes) => availableSizes?.length > 1),
        take(1)
      )
      .subscribe(() => {
        this.isItemSizeRequired = true;
        this.changeDetectorRef.detectChanges();
      });

    this.libraryTakeoffDetailFacade.selectedSize$.pipe(takeUntil(this.isDestroyed$)).subscribe((selectedSize) => {
      this.takeoffForm.controls.size.setValue(selectedSize, { emitEvent: false });
    });
  }

  private setupTakeoffStream() {
    this.coreTakeoffApi.activeTakeoff$.pipe(takeUntil(this.isDestroyed$)).subscribe((activeTakeoff) => {
      this.takeoffDetail = activeTakeoff;
    });
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
