import {
  Component,
  ContentChildren,
  Input,
  OnDestroy,
  OnInit,
  QueryList,
  ViewChild,
  model,
  signal,
  output,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective } from '@angular/forms';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil } from 'rxjs/operators';

import { CoreTakeoffFacade, TakeoffPanelFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { TranslocoService } from '@jsverse/transloco';
import { MEPFormTemplateDirective } from '../../directives/mep-form-template.directive';
import { featureScopeName } from '../../transloco.scope';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-takeoff-panel',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
  providers: [TakeoffPanelFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffPanelComponent implements OnInit, OnDestroy {
  @ContentChildren(MEPFormTemplateDirective) mepTemplateDirectives: QueryList<MEPFormTemplateDirective>;
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelWidth: string = '382px';
  @Input() title: string = '';
  @Input() showCloseBtn = true;
  @Input() confirmCancelEnabled = false;
  @Input() abortCommit: () => boolean = () => false;

  committed = output();
  linkedMeasureCommitted = output();
  visible = model<boolean>(true);

  private unsubscribe$ = new Subject<void>();

  get detailsTemplate() {
    return this.getTemplate('details');
  }

  get footerTemplate() {
    return this.getTemplate('footer');
  }
  isPanelBusy$: Observable<boolean>;
  isOpen = false;
  takeoffPanelForm: FormGroup;
  isFormInvalid = signal(false);
  isEditMode = false;

  constructor(
    private formBuilder: FormBuilder,
    private takeoffPanelFacade: TakeoffPanelFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private mepDialogService: MepDialogService,
    private translocoService: TranslocoService
  ) {
    this.isPanelBusy$ = this.takeoffPanelFacade.isTakeoffPanelBusy$;
    this.setupTakeoffForm();

    this.handleLinkedMeasureCommitted();
  }

  private handleLinkedMeasureCommitted() {
    toObservable(this.takeoffPanelFacade.isLinkedMeasureCommitted)
      .pipe(
        filter((isMeasureCommitted) => !!isMeasureCommitted),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        // In two stage commit scenario we don't want to commit when the linked measure is confirmed committed,
        // instead we want to emit the linkedMeasureCommitted event and defer commit back to the panel itself via the button
        if (this.takeoffPanelFacade.isTwoStageCommit()) {
          this.linkedMeasureCommitted.emit();
          return;
        }
        this.validateAndCommit();
      });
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
      this.forceValidateAllFormFields(this.takeoffPanelForm);
    });

    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isOpen = false;
      this.visible.set(false);
    });
  }

  onPanelCloseClicked() {
    this.takeoffPanelFacade.takeoffPanelClosed();
  }

  onCancelButtonClicked() {
    if (this.confirmCancelEnabled) {
      this.showCancelConfirmation();
      return;
    }
    this.handlePanelCancelled();
  }

  onCommitButtonClicked() {
    if (
      this.takeoffPanelFacade.isMeasureLinked() &&
      !this.takeoffPanelFacade.isLinkedMeasureCommitted() &&
      !this.isEditMode
    ) {
      this.takeoffPanelFacade.requestMeasureCommit();
    } else {
      this.validateAndCommit();
    }
  }

  ngOnDestroy() {
    this.takeoffPanelFacade.takeoffPanelDestroyed();
    this.unsubscribe$.next();
  }

  private validateAndCommit() {
    if (this.takeoffPanelForm.valid) {
      this.committed.emit();
      if (this.abortCommit()) {
        // scenario where the commit is aborted from other consumers of the committed event
        return;
      }
      this.takeoffPanelFacade.takeoffPanelCommit();
    } else {
      this.forceValidateAllFormFields(this.takeoffPanelForm);
    }
  }

  private showCancelConfirmation() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${featureScopeName}.takeoffPanel.cancelConfirmation.title`),
      message: this.translocoService.translate(`${featureScopeName}.takeoffPanel.cancelConfirmation.message`),
      primaryButtonText: this.translocoService.translate(`${featureScopeName}.takeoffPanel.cancelConfirmation.leave`),
      secondaryButtonText: this.translocoService.translate(`${featureScopeName}.takeoffPanel.cancelConfirmation.stay`),
    });

    this.mepDialogService.customDialog(dialogOptions).afterClosed$.subscribe((confirmed) => {
      if (confirmed) {
        this.handlePanelCancelled();
      }
    });
  }

  private handlePanelCancelled() {
    this.takeoffPanelFacade.takeoffPanelCancelled();
  }

  private toggleVisibilityOnOpenChange() {
    this.takeoffPanelFacade.isTakeoffPanelOpen$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe$))
      .subscribe((isOpen) => {
        this.isOpen = isOpen;
      });
  }

  private forceValidateAllFormFields(formGroup: FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      if (control instanceof FormGroup) {
        this.forceValidateAllFormFields(control);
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

  private getTemplate(templateName: string) {
    return this.mepTemplateDirectives?.find((directive) => directive.templateName === templateName);
  }
}
