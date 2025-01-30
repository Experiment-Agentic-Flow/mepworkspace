import { Component, computed, OnChanges, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup, LengthTakeoffAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-quantity-popup',
  templateUrl: './quantity-popup.component.html',
  styleUrls: ['./quantity-popup.component.scss'],
})
export class QuantityPopupComponent {
  // TODO: rename to IsoQuantityPopupComponent
  submitted = false;
  quantityForm: FormGroup;
  annotationLengthUom$ = this.drawingsApi.selectedDrawing$.pipe(
    map((selectedDrawing) => selectedDrawing?.scale?.drawingUoM?.abbreviation)
  );

  readonly annotationGroup = signal<AnnotationGroup<LengthTakeoffAnnotation>>(undefined);

  readonly showQuantityPopup = computed(() => Boolean(this.annotationGroup()));

  readonly previousQuantity = computed(() => this.annotationGroup()?.totalIsoLength);

  constructor(
    private formBuilder: FormBuilder,
    private drawingsApi: DrawingsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private annotationsApi: AnnotationsApi
  ) {
    this.createQuantityForm();

    this.sharedGraphicalTakeoffFacade.isoInputRequested$.pipe(takeUntilDestroyed()).subscribe((group) => {
      this.annotationGroup.set(group);
      this.createQuantityForm();
    });
  }

  createQuantityForm() {
    this.submitted = false;
    this.quantityForm = this.formBuilder.group({
      quantity: [null, [Validators.required, Validators.min(0.25)]],
    });
  }

  onSave() {
    this.submitted = true;
    if (this.quantityForm.invalid) {
      return;
    }

    const group: AnnotationGroup<LengthTakeoffAnnotation> = {
      ...this.annotationGroup(),
      totalIsoLength: this.quantityForm.value.quantity,
    };
    this.annotationsApi.handleGroupPersistence({
      groupsToCreate: [group],
      groupsToUpdate: [],
      groupIdsToDelete: [],
      takeoffIdsToDelete: [],
      actionType: undefined,
    });

    this.annotationGroup.set(undefined);
  }

  cancel() {
    if (!this.annotationGroup()) {
      // already closed
      return;
    }

    this.annotationGroup.set(undefined);
    this.annotationsApi.loadAnnotationsForDrawing(this.drawingsApi.selectedDrawing().id);
  }

  onShown(e: any) {
    e.component.content().querySelector('input').focus();
  }
}
