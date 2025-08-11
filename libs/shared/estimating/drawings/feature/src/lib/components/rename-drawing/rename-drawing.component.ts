import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-rename-drawing',
  templateUrl: './rename-drawing.component.html',
  styleUrls: ['./rename-drawing.component.scss'],
  standalone: false,
})
export class RenameDrawingComponent implements AfterViewInit {
  @ViewChild('numberText') numberText: ElementRef<HTMLInputElement>;
  renameDrawingForm: FormGroup<{
    numberText: FormControl<string>;
    drawingName: FormControl<string>;
  }>;
  duplicateNameAndNumber = false;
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
    this.drawingsFacade.selectedDrawing$.pipe(takeUntilDestroyed()).subscribe((drawing) => {
      this.selectedDrawing = drawing;
      this.renameDrawingForm.patchValue({
        numberText: this.selectedDrawing?.numberText,
        drawingName: this.selectedDrawing?.name,
      });
    });

    this.renameDrawingForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      const newDrawingName = this.renameDrawingForm.value.drawingName?.trim();
      const hasDrawingNameChanged = newDrawingName !== this.selectedDrawing.name;

      const newDrawingNumberText = this.renameDrawingForm.value.numberText?.trim();
      const hasNumberTextChanged = newDrawingNumberText !== this.selectedDrawing.numberText;

      this.unchangedValue = !(hasNumberTextChanged || hasDrawingNameChanged);
      this.duplicateNameAndNumber = false;
    });
  }

  ngAfterViewInit(): void {
    this.selectInputText();
  }

  onClose(event: Event) {
    // Closing the window
    this.drawingsFacade.setRenameDrawingContext('none');
    this.stopEventPropagation(event);
  }

  onCommit(event: Event) {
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
        this.duplicateNameAndNumber = duplicateName;

        if (this.duplicateNameAndNumber) {
          return;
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
