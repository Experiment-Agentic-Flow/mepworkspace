import {
  Component,
  ContentChildren,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  QueryList,
  ViewChild
} from '@angular/core';
import { FormBuilder, FormControlStatus, FormGroup, FormGroupDirective } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, startWith, takeUntil, tap } from 'rxjs/operators';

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

  get autoFittingsTemplate() {
    return this.mepTemplateDirectives?.find((x) => x.templateName === 'autoFittings');
  }

  isPanelBusy$: Observable<boolean>;
  isOpen = false;
  takeoffPanelForm: FormGroup;
  isCommitButtonDisabled$: Observable<boolean>;

  constructor(
    private formBuilder: FormBuilder,
    private takeoffPanelFacade: TakeoffPanelFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade
  ) {
    this.isPanelBusy$ = this.takeoffPanelFacade.isTakeoffPanelBusy$;
    this.setupTakeoffForm();
  }

  ngOnInit(): void {
    this.isCommitButtonDisabled$ = this.takeoffPanelForm.statusChanges.pipe(
      startWith('INVALID' as FormControlStatus),
      filter((status) => status !== 'PENDING'),
      map((status) => status === 'INVALID')
    );

    this.toggleVisibilityOnOpenChange();

    this.takeoffPanelFacade.commitTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.formGroupRef.onSubmit({} as Event);
    });

    this.takeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelCancelled();
    });

    this.takeoffPanelFacade.activeTakeoff$
      .pipe(distinctUntilChanged((prev, curr) => prev?.id === curr?.id))
      .subscribe(() => {
        this.takeoffPanelForm.markAsPristine();
        this.takeoffPanelForm.markAsUntouched();
      });

    this.sharedTakeoffFacade.takeoffError$.pipe(takeUntil(this.unsubscribe$)).subscribe((error) => {
      this.validateAllFormFields(this.takeoffPanelForm);
    });
  }

  onPanelCloseClicked() {
    this.takeoffPanelFacade.takeoffPanelClosed();
    this.isOpen = false;
  }

  onCancelButtonClicked() {
    this.handlePanelCancelled();
  }

  onFormSubmit() {
    if (this.takeoffPanelForm.valid) {
      this.takeoffPanelFacade.takeoffPanelCommitted();
      this.committed.emit();
    } else {
      this.validateAllFormFields(this.takeoffPanelForm);
    }
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelDestroyed();
    this.unsubscribe$.next();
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

  private validateAllFormFields(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      if (control instanceof FormGroup) {
        this.validateAllFormFields(control);
      } else {
        control.markAsDirty();
        control.markAsTouched();
        control.updateValueAndValidity();
      }
    });
  }

  private setupTakeoffForm() {
    this.takeoffPanelForm = this.formBuilder.group({});
    this.takeoffPanelForm.addControl('workBreakdowns', new FormGroup({}));
  }
}
