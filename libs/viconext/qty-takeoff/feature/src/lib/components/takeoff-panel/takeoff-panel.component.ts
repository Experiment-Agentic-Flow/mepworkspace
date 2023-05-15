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
import { TakeoffPanelFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Store } from '@ngrx/store';
//import { TakeoffPanelFacade } from '@hcworkspace/viconext/qty-takeoff/data-access';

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

  private unsubscribe$ = new Subject();
  isOpen: boolean;

  isPanelBusy$: Observable<boolean>
  takeoffPanelForm: FormGroup;

  constructor(formBuilder: FormBuilder, private takeoffPanelFacade: TakeoffPanelFacade, private store: Store) {
    this.takeoffPanelForm = formBuilder.group({});
    //this.isPanelBusy$ = this.takeoffPanelFacade.isTakeoffPanelBusy$;
  }

  ngOnInit(): void {
    this.toggleVisibilityOnOpenChange();
    this.takeoffPanelFacade.commitTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.takeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelCancelled();
    });
  }

  onPanelCloseClicked() {
    this.takeoffPanelFacade.takeoffPanelClosed();
    this.isOpen = false;
  }

  onCancelButtonClicked() {
    this.handlePanelCancelled();
  }

  private handlePanelCancelled() {
   this.takeoffPanelFacade.takeoffPanelCancelled();
    this.isOpen = false;
  }

  private toggleVisibilityOnOpenChange() {
    this.takeoffPanelFacade.isTakeoffPanelOpen$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((isOpen) => {
        this.isOpen = isOpen;
      });
  }

  onFormSubmit() {
    if (this.takeoffPanelForm.valid) {
      this.takeoffPanelFacade.takeoffPanelCommitted();
      this.committedAddTakeoff.emit();
    }
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelDestroyed();
    this.unsubscribe$.next();
  }
}
