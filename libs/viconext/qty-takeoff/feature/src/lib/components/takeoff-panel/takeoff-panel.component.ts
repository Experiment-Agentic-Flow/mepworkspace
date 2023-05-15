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
import { ItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { filterCategoriesAutoSelected } from 'libs/shared/content-search/data-access/src/lib/+state/filters/search-filter.actions';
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
  description: string;
  itemType: ItemType;
  isFormSubmitted = false;

  constructor(formBuilder: FormBuilder, private takeoffPanelFacade: TakeoffPanelFacade, private store: Store) {
    this.takeoffPanelForm = formBuilder.group({});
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

  onPanelCloseClick() {
    this.takeoffPanelFacade.takeoffPanelClosed();
    this.isOpen = false;
    this.isFormSubmitted = false;
  }

  onCancelButtonClick() {
    this.handlePanelCancelled();
    this.isFormSubmitted = false;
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
    this.isFormSubmitted = true;
    if (this.takeoffPanelForm.valid) {
      this.takeoffPanelFacade.takeoffPanelCommitted();
      this.committedAddTakeoff.emit();
      this.isFormSubmitted = false;
    }
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelDestroyed();
    this.unsubscribe$.next();
  }
}
