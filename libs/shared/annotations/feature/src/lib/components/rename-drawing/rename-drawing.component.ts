import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { Subscription } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-rename-drawing',
  templateUrl: './rename-drawing.component.html',
  styleUrls: ['./rename-drawing.component.scss'],
})
export class RenameDrawingComponent implements OnInit, OnDestroy {
  renameDrawingForm: FormGroup;
  submitted = false;
  duplicateName = false;
  selectedDrawing: Drawing;
  checkNameDuplicateSubscription$: Subscription;
  selectedDrawingSubscription$: Subscription;

  constructor(
    public formBuilder: FormBuilder,
    private annotationsFacade: AnnotationsFacade,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.renameDrawingForm = this.formBuilder.group({
      drawingName: ['', [Validators.required]],
    });
    // Populating the input value with the selected drawing's name
    this.selectedDrawingSubscription$ = this.stateService.selectedDrawing$.subscribe((drawing) => {
      this.selectedDrawing = drawing;
      this.renameDrawingForm.patchValue({ drawingName: this.selectedDrawing?.name });
    });
  }

  ngOnDestroy() {
    this.selectedDrawingSubscription$.unsubscribe();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.renameDrawingForm.controls;
  }

  onClose() {
    this.submitted = false;
    // Closing the window
    this.annotationsFacade.toggleRenameCurrentDrawingForm(false);
  }

  onCommit() {
    this.submitted = true;
    const newDrawingName = this.renameDrawingForm.value.drawingName;

    this.stateService
      .checkDrawingNameExistance(this.selectedDrawing.estimateId, newDrawingName)
      .subscribe((duplicateName: boolean) => {
        // If input value consists of a duplicate name, an error is shown to the user
        this.duplicateName = duplicateName;
        if (this.duplicateName) return;

        // If input value is not duplicated, the current drawing is renamed and the window is closed
        this.stateService.renameCurrentDrawing(
          this.selectedDrawing.id,
          newDrawingName,
          this.selectedDrawing.name
        );
        this.annotationsFacade.toggleRenameCurrentDrawingForm(false);
      });
  }
}
