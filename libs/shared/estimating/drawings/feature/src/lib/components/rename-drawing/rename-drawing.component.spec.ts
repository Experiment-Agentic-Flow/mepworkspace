import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { DrawingsFacade, DrawingsService } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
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

    drawingsService = MockService(DrawingsService, {
      drawingNameAndNumberExists: jest.fn().mockReturnValue(of(false)),
    });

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
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: DrawingsService, useValue: drawingsService },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(RenameDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  describe('constructor', () => {
    it('should initialize the form with default values', () => {
      createComponent();

      expect(component.renameDrawingForm).toBeDefined();
      expect(component.renameDrawingForm.value).toEqual({
        numberText: '15',
        drawingName: 'MockSVGDrawing',
      });
    });
  });

  describe('ngAfterViewInit', () => {
    it('should call selectInputText', () => {
      createComponent();
      jest.spyOn(component, 'selectInputText');

      component.ngAfterViewInit();

      expect(component.selectInputText).toHaveBeenCalled();
    });
  });

  describe('selectInputText', () => {
    it('should select the entire number of the drawing', (done) => {
      createComponent();

      const drawingNumberText = fixture.debugElement.query(By.css('#numberText')).nativeElement;
      jest.spyOn(drawingNumberText, 'select');

      component.selectInputText();

      requestAnimationFrame(() => {
        expect(drawingNumberText.select).toHaveBeenCalled();
        done();
      });
    });
  });

  describe('onClose', () => {
    it('Get selected drawing and set value on input', () => {
      createComponent();
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary'))
        .nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(component.submitted).toBeFalsy();
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledTimes(1);
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledWith('none');
    });
  });

  describe('onCommit', () => {
    it('Toggle rename current drawing form and proceed when both name and number are updated', () => {
      createComponent();
      component.renameDrawingForm.patchValue({ numberText: 'new number text', drawingName: 'new drawing name' });

      component.unchangedValue = false;

      fixture.detectChanges();

      const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
      commitButton.click();

      expect(commitButton.disabled).toBe(false);
      expect(component.duplicateName).toBeFalse();
      expect(component.submitted).toBeTruthy();

      expect(drawingsService.drawingNameAndNumberExists).toHaveBeenCalledWith(
        component.selectedDrawing.estimateId,
        component.selectedDrawing.id,
        'new drawing name',
        'new number text'
      );
      expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledExactlyOnceWith(
        component.selectedDrawing.id,
        'new drawing name',
        component.selectedDrawing.name,
        'new number text',
        component.selectedDrawing.numberText
      );

      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledExactlyOnceWith('none');
    });

    it('Toggle rename current drawing form and not rename drawing when the drawing name and number text are not changed', () => {
      jest.spyOn(drawingsService, 'drawingNameAndNumberExists').mockReturnValue(of(true));

      createComponent();

      component.duplicateName = true;
      component.renameDrawingForm.patchValue({ numberText: '15', drawingName: 'MockSVGDrawing' });

      component.unchangedValue = false;

      fixture.detectChanges();

      const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
      expect(commitButton.disabled).toBe(false);
      commitButton.click();

      expect(commitButton.disabled).toBe(false);
      expect(component.showErrorForDuplicateName).toBe(false);
      expect(component.submitted).toBe(true);

      expect(drawingsService.drawingNameAndNumberExists).toHaveBeenCalledWith(
        component.selectedDrawing.estimateId,
        component.selectedDrawing.id,
        'MockSVGDrawing',
        '15'
      );
      expect(drawingsFacade.editDrawingNameAndNumber).not.toHaveBeenCalled();
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledExactlyOnceWith('none');
    });

    it('Toggle rename current drawing form and proceed with renaming without changing the number', () => {
      createComponent();

      component.duplicateName = false;
      component.renameDrawingForm.patchValue({ numberText: '15', drawingName: 'new drawing name' });

      component.unchangedValue = false;
      fixture.detectChanges();

      const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
      commitButton.click();

      expect(commitButton.disabled).toBe(false);
      expect(component.showErrorForDuplicateName).toBe(false);
      expect(component.submitted).toBe(true);
      expect(drawingsService.drawingNameAndNumberExists).toHaveBeenCalledWith(
        component.selectedDrawing.estimateId,
        component.selectedDrawing.id,
        'new drawing name',
        '15'
      );
      expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledExactlyOnceWith(
        component.selectedDrawing.id,
        'new drawing name',
        component.selectedDrawing.name,
        '15',
        component.selectedDrawing.numberText
      );
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledExactlyOnceWith('none');
    });

    it('Toggle rename current drawing form and proceed with renaming without changing the name', () => {
      createComponent();
      component.duplicateName = false;
      component.renameDrawingForm.patchValue({ numberText: 'new number text', drawingName: 'MockSVGDrawing' });

      component.unchangedValue = false;
      fixture.detectChanges();

      const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
      commitButton.click();

      expect(commitButton.disabled).toBe(false);
      expect(component.showErrorForDuplicateName).toBe(false);
      expect(component.submitted).toBe(true);
      expect(drawingsService.drawingNameAndNumberExists).toHaveBeenCalledWith(
        component.selectedDrawing.estimateId,
        component.selectedDrawing.id,
        'MockSVGDrawing',
        'new number text'
      );
      expect(drawingsFacade.editDrawingNameAndNumber).toHaveBeenCalledExactlyOnceWith(
        component.selectedDrawing.id,
        'MockSVGDrawing',
        component.selectedDrawing.name,
        'new number text',
        component.selectedDrawing.numberText
      );
      expect(drawingsFacade.setRenameDrawingContext).toHaveBeenCalledExactlyOnceWith('none');
    });

    it('should set duplicateName flag when drawing name exists', () => {
      jest.spyOn(drawingsService, 'drawingNameAndNumberExists').mockReturnValue(of(true));

      createComponent();

      component.renameDrawingForm.patchValue({ numberText: 'Value', drawingName: 'DuplicateName' });
      component.duplicateName = true;

      const commitButton = fixture.debugElement.query(By.css('#save-button')).nativeElement as HTMLButtonElement;
      commitButton.click();

      expect(commitButton.disabled).toBe(true);
      expect(component.submitted).toBeFalse();
      expect(drawingsFacade.editDrawingNameAndNumber).not.toHaveBeenCalled();
      expect(drawingsFacade.setRenameDrawingContext).not.toHaveBeenCalled();
      expect(component.showErrorForDuplicateName).toBe(true);
    });
  });

  describe('showErrorForDuplicateName', () => {
    it('should return true when duplicateName is true and the new name is different from the current name', () => {
      createComponent();

      component.renameDrawingForm.patchValue({ drawingName: 'DuplicateName', numberText: '2' });
      component.duplicateName = true;

      fixture.detectChanges();

      expect(component.showErrorForDuplicateName).toBeTrue();
    });

    it('should return false when duplicateName is false', () => {
      createComponent();

      component.renameDrawingForm.patchValue({ drawingName: 'DuplicateName', numberText: '2' });
      component.duplicateName = false;

      fixture.detectChanges();

      expect(component.showErrorForDuplicateName).toBeFalse();
    });

    it('should return false when the new name is the same as the current name', () => {
      createComponent();

      component.renameDrawingForm.patchValue({ drawingName: 'MockSVGDrawing', numberText: '2' });
      component.duplicateName = true;

      fixture.detectChanges();

      expect(component.showErrorForDuplicateName).toBeFalse();
    });
  });
});
