import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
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
export class RenameDrawingComponent implements OnDestroy, AfterViewInit {
  @ViewChild('numberText') numberText: ElementRef<HTMLInputElement>;
  readonly unsubscribe$ = new Subject<void>();
  renameDrawingForm: FormGroup<{
    numberText: FormControl<string>;
    drawingName: FormControl<string>;
  }>;
  submitted = false;
  duplicateName = false;
  selectedDrawing: Drawing;
  unchangedValue = true;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private drawingsService: DrawingsService
  ) {
    this.renameDrawingForm = new FormGroup({
      numberText: new FormControl(''),
      drawingName: new FormControl('', [Validators.required]),
    });

    // Populating the input value with the selected drawing's name
    this.drawingsFacade.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawing) => {
      this.selectedDrawing = drawing;
      this.renameDrawingForm.patchValue({
        numberText: this.selectedDrawing?.numberText,
        drawingName: this.selectedDrawing?.name,
      });
    });

    this.renameDrawingForm.valueChanges.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      const newDrawingName = this.renameDrawingForm.value.drawingName;
      const hasDrawingNameChanged = newDrawingName !== this.selectedDrawing.name;

      if (hasDrawingNameChanged) {
        this.duplicateName = false;
      }

      const newDrawingNumberText = this.renameDrawingForm.value.numberText;
      const hasNumberTextChanged = newDrawingNumberText !== this.selectedDrawing.numberText;

      this.unchangedValue = !(hasNumberTextChanged || hasDrawingNameChanged);
    });
  }

  public get showErrorForDuplicateName() {
    const newDrawingName = this.renameDrawingForm.value.drawingName;
    return this.duplicateName && this.selectedDrawing.name != newDrawingName;
  }

  ngAfterViewInit(): void {
    this.selectInputText();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onClose(event: Event) {
    this.submitted = false;
    // Closing the window
    this.drawingsFacade.setRenameDrawingContext('none');
    this.stopEventPropagation(event);
  }

  onCommit(event: Event) {
    this.submitted = true;
    const newDrawingName: string = this.renameDrawingForm.value.drawingName?.trim();
    const newDrawingNumberText: string = this.renameDrawingForm.value.numberText?.trim();

    this.drawingsService
      .drawingNameAndNumberExists(
        this.selectedDrawing.estimateId,
        this.selectedDrawing.id,
        newDrawingName,
        newDrawingNumberText
      )
      .subscribe((duplicateName: boolean) => {
        this.duplicateName = duplicateName;
        if (this.duplicateName && this.selectedDrawing.name != newDrawingName) {
          return;
        } else {
          this.duplicateName = false;
        }

        if (this.selectedDrawing.name != newDrawingName || this.selectedDrawing.numberText !== newDrawingNumberText) {
          this.drawingsFacade.editDrawingNameAndNumber(
            this.selectedDrawing.id,
            newDrawingName,
            this.selectedDrawing.name,
            newDrawingNumberText,
            this.selectedDrawing.numberText
          );
        }

        this.drawingsFacade.setRenameDrawingContext('none');

        this.unchangedValue = false;
      });
    this.stopEventPropagation(event);
  }

  renameDrawingFromClick(event: Event) {
    this.stopEventPropagation(event);
  }

  selectInputText() {
    requestAnimationFrame(() => {
      this.numberText.nativeElement.select();
    });
  }

  private stopEventPropagation(event: Event) {
    event.stopPropagation();
    event.preventDefault();
  }
}
