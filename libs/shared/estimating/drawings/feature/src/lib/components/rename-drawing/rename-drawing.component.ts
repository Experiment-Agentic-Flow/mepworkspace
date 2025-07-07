import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Subject, Subscription } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-rename-drawing',
  templateUrl: './rename-drawing.component.html',
  styleUrls: ['./rename-drawing.component.scss'],
  standalone: false,
})
export class RenameDrawingComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('numberText') numberText: ElementRef<HTMLInputElement>;
  readonly unsubscribe$ = new Subject<void>();
  renameDrawingForm: FormGroup;
  submitted = false;
  duplicateName = false;
  selectedDrawing: Drawing;
  unchangedValue = true;
  private renameDrawingFormValueChangesSubscription: Subscription | undefined;
  private duplicateDrawingSubscription: Subscription | undefined;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private drawingsService: DrawingsService,
    public formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.renameDrawingForm = this.formBuilder.group({
      numberText: [''],
      drawingName: ['', [Validators.required]],
    });
    // Populating the input value with the selected drawing's name
    this.drawingsFacade.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawing) => {
      this.selectedDrawing = drawing;
      this.renameDrawingForm.patchValue({
        numberText: this.selectedDrawing?.numberText,
        drawingName: this.selectedDrawing?.name,
      });
    });

    this.renameDrawingForm
      .get('drawingName')
      ?.valueChanges.pipe(takeUntil(this.unsubscribe$))
      .subscribe((newDrawingName) => {
        const hasDrawingNameChanged = newDrawingName !== this.selectedDrawing.name;

        if (hasDrawingNameChanged) {
          this.duplicateName = false;
        }
      });

    this.renameDrawingFormValueChangesSubscription = this.renameDrawingForm.valueChanges.subscribe(
      (renamedDrawingFormValues) => {
        const newDrawingNumberText = renamedDrawingFormValues.numberText;
        const hasNumberTextChanged = newDrawingNumberText !== this.selectedDrawing.numberText;
        const hasDrawingNameChanged = renamedDrawingFormValues.drawingName !== this.selectedDrawing.name;

        this.unchangedValue = !(hasNumberTextChanged || hasDrawingNameChanged);
      }
    );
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
    const newDrawingName: string = this.renameDrawingForm.value.drawingName;
    const newDrawingNumberText: string = this.renameDrawingForm.value.numberText;

    this.drawingsService
      .drawingNameExists(this.selectedDrawing.estimateId, newDrawingName)
      .subscribe((duplicateName: boolean) => {
        this.duplicateName = duplicateName;
        if (this.duplicateName && this.selectedDrawing.name != newDrawingName) {
          return;
        } else {
          this.duplicateName = false;
        }

        if (this.selectedDrawing.name != newDrawingName) {
          this.drawingsFacade.editDrawingName(this.selectedDrawing.id, newDrawingName, this.selectedDrawing.name);
        }

        if (this.selectedDrawing.numberText != newDrawingNumberText) {
          this.drawingsFacade.editDrawingNumberText(
            this.selectedDrawing.id,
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
