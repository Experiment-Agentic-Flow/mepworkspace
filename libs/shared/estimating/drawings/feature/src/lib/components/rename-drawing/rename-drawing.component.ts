import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-rename-drawing',
  templateUrl: './rename-drawing.component.html',
  styleUrls: ['./rename-drawing.component.scss'],
  standalone: false,
})
export class RenameDrawingComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('drawingName') drawingName: ElementRef<HTMLInputElement>;
  readonly unsubscribe$ = new Subject<void>();
  renameDrawingForm: FormGroup;
  submitted = false;
  duplicateName = false;
  selectedDrawing: Drawing;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private drawingsService: DrawingsService,
    public formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.renameDrawingForm = this.formBuilder.group({
      numberText: [''],
      drawingName: ['', [Validators.required, this.emptyNameValidator]],
    });
    // Populating the input value with the selected drawing's name
    this.renameDrawingForm.statusChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => this.cd.markForCheck());

    this.drawingsFacade.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawing) => {
      this.selectedDrawing = drawing;
      this.renameDrawingForm.patchValue({
        numberText: this.selectedDrawing?.numberText,
        drawingName: this.selectedDrawing?.name,
      });
    });
  }

  private emptyNameValidator(control: AbstractControl) {
    const value = control?.value;
    const isEmpty = !value || (typeof value === 'string' && value.trim() === '');

    if (isEmpty) {
      return { isEmpty: true };
    }
    return null;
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
    this.drawingsFacade.setRenameDrawingContext('none');
    this.stopEventPropagation(event);
  }

  onCommit(event: Event) {
    this.submitted = true;
    const newDrawingName = this.renameDrawingForm.value.drawingName;
    const newDrawingNumberText = this.renameDrawingForm.value.numberText;

    this.drawingsService
      .drawingNameExists(this.selectedDrawing.estimateId, newDrawingName)
      .subscribe((duplicateName: boolean) => {
        // If input value consists of a duplicate name, an error is shown to the user
        this.duplicateName = duplicateName;
        if (this.duplicateName) {
          return;
        }

        // If input value is not duplicated, the current drawing is renamed and the window is closed
        this.drawingsFacade.editDrawingName(this.selectedDrawing.id, newDrawingName, this.selectedDrawing.name);
        this.drawingsFacade.editDrawingNumberText(
          this.selectedDrawing.id,
          newDrawingNumberText,
          this.selectedDrawing.numberText
        );

        this.drawingsFacade.setRenameDrawingContext('none');
      });
    this.stopEventPropagation(event);
  }

  renameDrawingFromClick(event: Event) {
    this.stopEventPropagation(event);
  }

  selectInputText() {
    requestAnimationFrame(() => {
      this.drawingName.nativeElement.select();
    });
  }

  private stopEventPropagation(event: Event) {
    event.stopPropagation();
    event.preventDefault();
  }
}
