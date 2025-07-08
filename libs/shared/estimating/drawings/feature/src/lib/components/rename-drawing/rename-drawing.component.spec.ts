import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { RenameDrawingComponent } from './rename-drawing.component';

@Directive({
  selector: '[formGroup]',
  standalone: false,
})
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('RenameDrawingComponent', () => {
  let component: RenameDrawingComponent;
  let fixture: ComponentFixture<RenameDrawingComponent>;

  let drawingsFacade: DrawingsFacade;
  let drawingsService: DrawingsService;

  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();

    drawingsFacade = MockService(DrawingsFacade, {
      selectedDrawing$: of({
        id: 'mockDrawingId1',
        numberText: '15',
        name: 'MockSVGDrawing',
        scale: {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
        },
        imagePath: 'mock-image-path',
        pngPath: 'mock-png-path',
      } as Drawing),
    });
    spyOnAllFunctions(drawingsFacade);

    drawingsService = MockService(DrawingsService);
    spyOnAllFunctions(drawingsService);

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        ReactiveFormsModule,
      ],
      declarations: [RenameDrawingComponent, FormGroupStubDirective],
      providers: [
        FormBuilder,
        { provide: FormBuilder, useValue: formBuilder },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DrawingsService, useValue: drawingsService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RenameDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('Get selected drawing and set value on input', () => {
      component.ngOnInit();

      expect(component.selectedDrawing.id).toBe('mockDrawingId1');
      expect(component.renameDrawingForm.value.drawingName).toBe('MockSVGDrawing');
      expect(component.renameDrawingForm.value.numberText).toBe('15');
    });

    it('Get selected drawing and it is undefined', () => {
      drawingsFacade.selectedDrawing$ = of(undefined);

      component.ngOnInit();

      expect(component.selectedDrawing).toBe(undefined);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should call selectInputText', () => {
      jest.spyOn(component, 'selectInputText');

      component.ngAfterViewInit();

      expect(component.selectInputText).toHaveBeenCalled();
    });
  });

  describe('selectInputText', () => {
    it('should select the entire number of the drawing', (done) => {
      const drawingNumberText = fixture.debugElement.query(By.css('#numberText')).nativeElement;
      jest.spyOn(drawingNumberText, 'select');

      component.selectInputText();

      requestAnimationFrame(() => {
        expect(drawingNumberText.select).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('formControls', () => {
    it('Get form controls', () => {
      let formControls = component.formControls;

      expect(formControls.numberText.value).toBe('15');
      expect(formControls.drawingName.value).toBe('MockSVGDrawing');
    });
  });

  describe('onClose', () => {
    it('Get selected drawing and set value on input', () => {
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'))
        .nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(component.submitted).toBeFalsy();
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
    });
  });

  describe('onCommit', () => {
    it('Toggle rename current drawing form and proceed with renaming', () => {
      drawingsService.drawingNameExists = jest.fn().mockReturnValue(of(false));
      component.renameDrawingForm.patchValue({ numberText: 'Value', drawingName: 'Value' });

      component.unchangedValue = false;

      fixture.detectChanges();

      const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
      commitButton.click();

      expect(component.duplicateName).toBeFalsy();
      expect(component.submitted).toBeTruthy();
      expect(commitButton.disabled).toBe(false);
      expect(drawingsFacade.editDrawingName).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.editDrawingName).toHaveBeenCalledWith(
        component.selectedDrawing.id,
        'Value',
        component.selectedDrawing.name
      );

      expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledWith(
        component.selectedDrawing.id,
        'Value',
        component.selectedDrawing.numberText
      );
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
    });

    describe('onCommit', () => {
      it('Toggle rename current drawing form and proceed when both name and number are updated', () => {
        drawingsService.drawingNameExists = () => of(false);
        component.renameDrawingForm.patchValue({ numberText: 'Value', drawingName: 'Value' });

        component.unchangedValue = false;

        fixture.detectChanges();

        const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
        commitButton.click();

        expect(commitButton.disabled).toBe(false);
        expect(component.duplicateName).toBeFalse();
        expect(component.submitted).toBeTruthy();
        expect(drawingsFacade.editDrawingName).toHaveBeenCalledTimes(1);
        expect(drawingsFacade.editDrawingName).toHaveBeenCalledWith(
          component.selectedDrawing.id,
          'Value',
          component.selectedDrawing.name
        );

        expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledTimes(1);
        expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledWith(
          component.selectedDrawing.id,
          'Value',
          component.selectedDrawing.numberText
        );

        expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledTimes(1);
        expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
      });

      it('Toggle rename current drawing form and proceed with renaming without changing the name', () => {
        drawingsService.drawingNameExists = jest.fn().mockReturnValue(of(true));
        component.duplicateName = true;
        component.renameDrawingForm.patchValue({ numberText: 'Value', drawingName: 'MockSVGDrawing' });

        component.unchangedValue = false;

        fixture.detectChanges();

        const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
        expect(commitButton.disabled).toBe(false);
        commitButton.click();

        expect(commitButton.disabled).toBe(false);
        expect(component.showErrorForDuplicateName).toBe(false);
        expect(component.submitted).toBe(true);
        expect(drawingsFacade.editDrawingName).toHaveBeenCalledTimes(0);
        expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledTimes(1);
        expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledWith(
          component.selectedDrawing.id,
          'Value',
          component.selectedDrawing.numberText
        );
        expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledTimes(1);
        expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
      });
      it('Toggle rename current drawing form and proceed with renaming without changing the number', () => {
        drawingsService.drawingNameExists = jest.fn().mockReturnValue(of(true));
        component.duplicateName = true;
        component.renameDrawingForm.patchValue({ numberText: 'Value', drawingName: 'MockSVGDrawing' });

        component.unchangedValue = false;

        fixture.detectChanges();

        const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
        commitButton.click();

        expect(commitButton.disabled).toBe(false);
        expect(component.showErrorForDuplicateName).toBe(false);
        expect(component.submitted).toBe(true);
        expect(drawingsFacade.editDrawingName).toHaveBeenCalledTimes(0);
        expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledTimes(1);
        expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledWith(
          component.selectedDrawing.id,
          'Value',
          component.selectedDrawing.numberText
        );
        expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledTimes(1);
        expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
      });

      it('should set duplicateName flag when drawing name exists', () => {
        drawingsService.drawingNameExists = () => of(true);
        component.renameDrawingForm.patchValue({ numberText: 'Value', drawingName: 'DuplicateName' });
        component.duplicateName = true;

        const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
        commitButton.click();

        expect(commitButton.disabled).toBe(true);
        expect(component.submitted).toBeFalse();
        expect(drawingsFacade.editDrawingName).toHaveBeenCalledTimes(0);
        expect(drawingsFacade.editDrawingNumberText).toHaveBeenCalledTimes(0);
        expect(component.showErrorForDuplicateName).toBe(true);
      });
    });

    describe('showErrorForDuplicateName', () => {
      it('should return true when duplicateName is true and the new name is different from the current name', () => {
        drawingsService.drawingNameExists = jest.fn().mockReturnValue(of(true));

        component.renameDrawingForm.patchValue({ drawingName: 'DuplicateName', numberText: '2' });
        component.duplicateName = true;

        fixture.detectChanges();

        expect(component.showErrorForDuplicateName).toBeTrue();
      });

      it('should return false when duplicateName is false', () => {
        drawingsService.drawingNameExists = jest.fn().mockReturnValue(of(false));

        component.renameDrawingForm.patchValue({ drawingName: 'DuplicateName', numberText: '2' });
        component.duplicateName = false;

        fixture.detectChanges();

        expect(component.showErrorForDuplicateName).toBeFalse();
      });

      it('should return false when the new name is the same as the current name', () => {
        drawingsService.drawingNameExists = jest.fn().mockReturnValue(of(true));

        component.renameDrawingForm.patchValue({ drawingName: 'MockSVGDrawing', numberText: '2' });
        component.duplicateName = true;

        fixture.detectChanges();

        expect(component.showErrorForDuplicateName).toBeFalse();
      });
    });
  });
});
