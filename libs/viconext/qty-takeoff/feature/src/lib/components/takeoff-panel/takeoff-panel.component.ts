import {
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective } from '@angular/forms';
import { QuantityTakeoffPanelFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';

@Component({
  selector: 'mep-takeoff-panel',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
})
export class TakeoffPanelComponent implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelWidth: string = '382';
  @Input() title: string = '';

  @Output() committedAddTakeoff = new EventEmitter<void>();
  @Output() takeoffPanelClosed = new EventEmitter<void>();

  private unsubscribe$ = new Subject();
  isOpen: boolean;

  isPanelBusy$: Observable<boolean>
  takeoffPanelForm: FormGroup;
  description: string;
  itemType: QuantityTakeoffItemType;
  isFormSubmitted = false;

  constructor(formBuilder: FormBuilder, private quantityTakeoffPanelFacade: QuantityTakeoffPanelFacade, private store: Store) {
    this.takeoffPanelForm = formBuilder.group({});
  }

  ngOnInit(): void {
    this.toggleVisibilityOnOpenChange();
    this.quantityTakeoffPanelFacade.commitQuantityTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.quantityTakeoffPanelFacade.cancelQuantityTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelCancelled();
    });
  }

  onPanelCloseClick() {
    this.quantityTakeoffPanelFacade.quantityTakeoffPanelClosed();
    this.isOpen = false;
    this.isFormSubmitted = false;
    this.takeoffPanelClosed.emit();
  }

  onCancelButtonClick() {
    this.handlePanelCancelled();
    this.isFormSubmitted = false;
    this.takeoffPanelClosed.emit();
  }

  private handlePanelCancelled() {
   this.quantityTakeoffPanelFacade.quantityTakeoffPanelCancelled();
    this.isOpen = false;
  }

  private toggleVisibilityOnOpenChange() {
    this.quantityTakeoffPanelFacade.isQuantityTakeoffPanelOpen$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((isOpen) => {
        this.isOpen = isOpen;
      });
  }

  onFormSubmit() {
    this.isFormSubmitted = true;
    if (this.takeoffPanelForm.valid) {
      this.quantityTakeoffPanelFacade.quantityTakeoffPanelCommitted();
      this.committedAddTakeoff.emit();
      this.isFormSubmitted = false;
    }
  }

  ngOnDestroy() {
    this.quantityTakeoffPanelFacade.quantityTakeoffPanelDestroyed();
    this.unsubscribe$.next();
  }
}
