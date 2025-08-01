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
  signal,
} from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';

import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { MEPFormTemplateDirective } from '../../directives/mep-form-template.directive';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

@Component({
  selector: 'mep-takeoff-panel',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
  providers: [TakeoffPanelFacade],
  standalone: false,
})
export class TakeoffPanelComponent implements OnInit, OnDestroy {
  @ContentChildren(MEPFormTemplateDirective) mepTemplateDirectives: QueryList<MEPFormTemplateDirective>;
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelWidth: string = '382';
  @Input() title: string = '';

  @Output() committed = new EventEmitter<AnnotationGroup[]>();

  private unsubscribe$ = new Subject<void>();

  get detailsTemplate() {
    return this.mepTemplateDirectives?.find((x) => x.templateName === 'details');
  }
  isPanelBusy$: Observable<boolean>;
  isOpen = false;
  takeoffPanelForm: FormGroup;
  isFormInvalid = signal(false);
  isEditMode = false;

  constructor(
    private formBuilder: FormBuilder,
    private takeoffPanelFacade: TakeoffPanelFacade,
    private coreTakeoffFacade: CoreTakeoffFacade
  ) {
    this.isPanelBusy$ = this.takeoffPanelFacade.isTakeoffPanelBusy$;
    this.setupTakeoffForm();
  }

  ngOnInit(): void {
    // Purposely subscribing to status updates immediately instead of a binding within the template.
    // When we subscribe from within the template we become a late subscriber and miss status changes from projected content.
    this.takeoffPanelForm.statusChanges
      .pipe(
        filter((status) => status !== 'PENDING'),
        map((status) => status === 'INVALID'),
        distinctUntilChanged(),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((isFormInvalid) => {
        this.isFormInvalid.set(isFormInvalid);
      });

    this.toggleVisibilityOnOpenChange();

    this.takeoffPanelFacade.commitTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe((annotationGroups) => {
      if (this.takeoffPanelForm.valid) {
        this.takeoffPanelFacade.takeoffPanelBusy();

        this.committed.emit(annotationGroups);
      } else {
        this.validateAllFormFields(this.takeoffPanelForm);
      }
    });

    this.takeoffPanelFacade.cancelTakeoff$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.handlePanelCancelled();
    });

    this.takeoffPanelFacade.activeTakeoff$
      .pipe(
        distinctUntilChanged((prev, curr) => prev?.id === curr?.id),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((takeoff) => {
        this.isEditMode = takeoff.mode === TakeoffMode.Edit;
        this.takeoffPanelForm.markAsPristine();
        this.takeoffPanelForm.markAsUntouched();
      });

    this.coreTakeoffFacade.takeoffError$.pipe(takeUntil(this.unsubscribe$)).subscribe((error) => {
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

  onCommitButtonClicked() {
    this.commitTakeoff();
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelDestroyed();
    this.unsubscribe$.next();
  }

  private commitTakeoff() {
    if (this.takeoffPanelForm.valid) {
      this.takeoffPanelFacade.takeoffPanelCommitted();

      if (!this.coreTakeoffFacade.graphicalTakeoff()) {
        this.committed.emit();
      }
    } else {
      this.validateAllFormFields(this.takeoffPanelForm);
    }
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
