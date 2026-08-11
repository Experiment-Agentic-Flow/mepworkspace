import { AfterViewInit, Component, ElementRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

@Component({
  selector: 'mep-rename-drawing',
  templateUrl: './rename-drawing.component.html',
  styleUrls: ['./rename-drawing.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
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

  constructor(private drawingsFacade: DrawingsFacade) {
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
    const newDrawingName = this.normalizeInputValue(this.renameDrawingForm.value.drawingName);
    const newDrawingNumberText = this.normalizeInputValue(this.renameDrawingForm.value.numberText);

    this.duplicateNameAndNumber = this.hasDuplicateDrawingTitle(newDrawingName, newDrawingNumberText);

    if (this.duplicateNameAndNumber || !this.hasDrawingTitleChanged(newDrawingName, newDrawingNumberText)) {
      this.stopEventPropagation(event);
      return;
    }

    this.drawingsFacade.editDrawingNameAndNumber(
      this.selectedDrawing.id,
      newDrawingName,
      this.selectedDrawing.name,
      newDrawingNumberText,
      this.selectedDrawing.numberText
    );

    this.drawingsFacade.setRenameDrawingContext('none');
    this.unchangedValue = false;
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

  private hasDuplicateDrawingTitle(name: string, numberText: string) {
    return this.drawingsFacade.currentActiveAndInactiveDrawings().some((drawing) => {
      return (
        drawing.id !== this.selectedDrawing.id &&
        this.normalizeInputValue(drawing.name) === name &&
        this.normalizeInputValue(drawing.numberText) === numberText
      );
    });
  }

  private hasDrawingTitleChanged(name: string, numberText: string) {
    return (
      this.normalizeInputValue(this.selectedDrawing.name) !== name ||
      this.normalizeInputValue(this.selectedDrawing.numberText) !== numberText
    );
  }

  private normalizeInputValue(value?: string) {
    return value?.trim() ?? '';
  }
}
