import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-rename-drawing',
  templateUrl: './rename-drawing.component.html',
  styleUrls: ['./rename-drawing.component.scss'],
})
export class RenameDrawingComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('drawingName') drawingName: ElementRef;
  readonly unsubscribe$ = new Subject<void>();
  renameDrawingForm: FormGroup;
  submitted = false;
  duplicateName = false;
  selectedDrawing: Drawing;

  constructor(
    public formBuilder: FormBuilder,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.renameDrawingForm = this.formBuilder.group({
      drawingName: ['', [Validators.required]],
    });
    // Populating the input value with the selected drawing's name
    this.stateService.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawing) => {
      this.selectedDrawing = drawing;
      this.renameDrawingForm.patchValue({ drawingName: this.selectedDrawing?.name });
    });
  }

  ngAfterViewInit(): void {
    this.selectInputText();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  get formControls(): { [key: string]: AbstractControl } {
    return this.renameDrawingForm.controls;
  }

  onClose(event: Event) {
    this.submitted = false;
    // Closing the window
    this.sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm(false);
    this.stopEventPropagation(event);
  }

  onCommit(event: Event) {
    this.submitted = true;
    const newDrawingName = this.renameDrawingForm.value.drawingName;

    this.stateService
      .checkDrawingNameExistance(this.selectedDrawing.estimateId, newDrawingName)
      .subscribe((duplicateName: boolean) => {
        // If input value consists of a duplicate name, an error is shown to the user
        this.duplicateName = duplicateName;
        if (this.duplicateName) return;

        // If input value is not duplicated, the current drawing is renamed and the window is closed
        this.stateService.renameDrawing(this.selectedDrawing.id, newDrawingName, this.selectedDrawing.name);
        this.sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm(false);
      });
    this.stopEventPropagation(event);
  }

  renameDrawingFromClick(event: Event) {
    this.stopEventPropagation(event);
  }

  selectInputText() {
    this.drawingName.nativeElement.select();
  }

  private stopEventPropagation(event: Event) {
    event.stopPropagation();
    event.preventDefault();
  }
}
