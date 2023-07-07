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
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil } from 'rxjs/operators';

import { SharedTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { MEPFormTemplateDirective } from '../../directives/mep-form-template.directive';

@Component({
  selector: 'mep-takeoff-panel',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
})
export class TakeoffPanelComponent implements OnInit, OnDestroy {
  @ContentChildren(MEPFormTemplateDirective) mepTemplateDirectives: QueryList<MEPFormTemplateDirective>;
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelWidth: string = '382';
  @Input() title: string = '';

  @Output() committed = new EventEmitter<void>();

  private unsubscribe$ = new Subject();

  get detailsTemplate() {
    return this.mepTemplateDirectives?.find((x) => x.templateName === 'details');
  }

  get priceLaborDetailsTemplate() {
    return this.mepTemplateDirectives?.find((x) => x.templateName === 'priceLaborDetails');
  }

  isPanelBusy$: Observable<boolean>
  isOpen = false;
  takeoffPanelForm: FormGroup;

  constructor(
    formBuilder: FormBuilder, 
    private takeoffPanelFacade: TakeoffPanelFacade, 
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {
    this.takeoffPanelForm = formBuilder.group({});
    this.takeoffPanelForm.addControl('workBreakdowns', new FormGroup({}));
    this.isPanelBusy$ = this.takeoffPanelFacade.isTakeoffPanelBusy$;
  }

  ngOnInit(): void {
    this.toggleVisibilityOnOpenChange();

    this.takeoffPanelFacade.commitTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.takeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelCancelled();
    });

    this.takeoffPanelFacade.activeTakeoff$.pipe(distinctUntilChanged((prev, curr) => prev?.id === curr?.id), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.takeoffPanelForm.markAsUntouched();
    });

    // this.sharedTakeoffFacade.takeoffError$.pipe(takeUntil(this.unsubscribe$)).subscribe((error) => {
    //   Object.values(this.takeoffPanelForm.controls).forEach((control) => {
    //     control.updateValueAndValidity({ emitEvent: false });
    //   });
    // });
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
    this.takeoffPanelForm.markAllAsTouched();

    if (this.takeoffPanelForm.valid) {
      this.takeoffPanelFacade.takeoffPanelCommitted();
      this.committed.emit();

    }
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelDestroyed();
    this.unsubscribe$.next();
  }
}
