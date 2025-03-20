import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormGroupDirective } from '@angular/forms';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffPanelFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffItem, QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Observable, Subject } from 'rxjs';
import { distinctUntilChanged, takeUntil, withLatestFrom, filter } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { AnnotationGroupSaveObject, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-quantity-takeoff-panel',
  templateUrl: './quantity-takeoff-panel.component.html',
  styleUrls: ['./quantity-takeoff-panel.component.scss'],
  standalone: false
})
export class TakeoffPanelComponent implements OnInit, OnDestroy {
  @ViewChild(FormGroupDirective) formGroupRef!: FormGroupDirective;
  @Input() panelWidth: string = '382';
  @Input() title: string = '';
  @Input() isAddTakeoffElement = false;
  @Input() selectedTakeoffItem: QuantityTakeoffItem;

  @Output() takeoffCommitted = new EventEmitter<void>();
  @Output() takeoffPanelClosed = new EventEmitter<void>();

  private unsubscribe$ = new Subject<void>();
  isOpen: boolean;

  isPanelBusy$: Observable<boolean>;
  takeoffPanelForm: FormGroup;
  isFormSubmitted = false;
  showTakeoffQuantitiesSection = false;

  saveAnnotationGroups$ = new Subject<void>();
  addTakeoffInProgress: boolean;
  selectedDrawing = null;

  constructor(
    formBuilder: FormBuilder,
    private quantityTakeoffPanelFacade: QuantityTakeoffPanelFacade,
    private quantityTakeoffItemDetailsFacade: QuantityTakeoffItemDetailsFacade,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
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

    this.quantityTakeoffItemDetailsFacade.takeoffItemTypeUpdated$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((itemType) => {
        this.onItemTypeChange(itemType);
      });

    this.stateService.activeDrawing$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((drawing) => (this.selectedDrawing = drawing));

    this.saveAnnotationGroups$
      .pipe(withLatestFrom(this.quantityTakeoffItemQuantitiesFacade.annotationGroups$), takeUntil(this.unsubscribe$))
      .subscribe(([x, annotationGroups]) => {
        if (annotationGroups.length > 0) {
          const saveObjects: AnnotationGroupSaveObject[] = annotationGroups.map((group) => ({
            annotationGroup: { ...group, user: undefined },
            crudOperation: CrudOperation.save,
            actionType: null,
          }));

          this.addTakeoffInProgress = true;
          this.stateService.saveAnnotationGroups(saveObjects);
          this.quantityTakeoffItemDetailsFacade.updateReferenceId(
            this.selectedDrawing.connectFileId,
            this.selectedDrawing.id
          );
        } else {
          this.quantityTakeoffPanelFacade.quantityTakeoffPanelCommitted();
          this.takeoffCommitted.emit();
        }
      });

    this.stateService.annotationsSaved$
      .pipe(
        filter((savedAnnotationGroups) => savedAnnotationGroups.annotationGroupIds.length > 0),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((savedAnnotationGroups) => {
        if (this.addTakeoffInProgress) {
          this.quantityTakeoffPanelFacade.quantityTakeoffPanelCommitted();
          this.takeoffCommitted.emit();
        }
      });
  }

  get headerTitle() {
    return this.isAddTakeoffElement
      ? this.translocoService.translate(
          'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElement'
        )
      : this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffPanel.panelHeader');
  }

  get buttonText(){
    return this.isAddTakeoffElement
      ? this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElement')
      : this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffPanel.addTakeoff');
  }

  onItemTypeChange(itemType: string) {
    if (QuantityTakeoffItemType[itemType]) {
      this.showTakeoffQuantitiesSection = true;
      return;
    }
    this.showTakeoffQuantitiesSection = false;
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
      this.saveAnnotationGroups$.next();
      this.isFormSubmitted = false;
    }
  }

  ngOnDestroy() {
    this.quantityTakeoffPanelFacade.quantityTakeoffPanelDestroyed();
    this.unsubscribe$.next();
  }
}
