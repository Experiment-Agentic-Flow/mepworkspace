import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { LengthTakeoffAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { map } from 'rxjs/operators';

@Component({
  selector: 'mep-iso-quantity-popup',
  templateUrl: './iso-quantity-popup.component.html',
  styleUrls: ['./iso-quantity-popup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class IsoQuantityPopupComponent {
  submitted = false;
  quantityForm: FormGroup;
  annotationLengthUom$ = this.drawingsApi.selectedDrawing$.pipe(
    map((selectedDrawing) => selectedDrawing?.scale?.drawingUoM?.abbreviation)
  );

  readonly annotationGroup = signal<LengthTakeoffAnnotationGroup>(undefined);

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

    const group: LengthTakeoffAnnotationGroup = {
      ...this.annotationGroup(),
      totalIsoLength: this.quantityForm.value.quantity,
    };
    this.annotationsApi.handleGroupPersistence({
      groupsToSave: [group],
      groupIdsToDelete: [],
      annotationsToDeleteInfo: [],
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
