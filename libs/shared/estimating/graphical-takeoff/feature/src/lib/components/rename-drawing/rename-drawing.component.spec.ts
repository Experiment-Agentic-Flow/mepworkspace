import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { RenameDrawingComponent } from './rename-drawing.component';
import { By } from '@angular/platform-browser';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '../../application-services/state.service';

@Directive({ selector: '[formGroup]' })
class FormGroupStubDirective {
  @Input() formGroup;
}

describe('RenameDrawingComponent', () => {
  let component: RenameDrawingComponent;
  let fixture: ComponentFixture<RenameDrawingComponent>;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;

  beforeEach(async () => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade);
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    const formBuilder: FormBuilder = new FormBuilder();

    stateService = <any>{
      selectedDrawing$: of({
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          scaleType: 'Engineering',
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
          order: 200,
        },
        imagePath: 'mock-image-path',
        pngPath: 'mock-png-path',
      }),
      checkDrawingNameExistance: of(false),
      renameDrawing: jasmine.createSpy('renameDrawing'),
    };

    await TestBed.configureTestingModule({
      imports: [FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        ReactiveFormsModule
      ],
      declarations: [RenameDrawingComponent, FormGroupStubDirective],
      providers: [
        FormBuilder,
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: FormBuilder, useValue: formBuilder },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
    });

    it('Get selected drawing and it is undefined', () => {
      stateService.selectedDrawing$ = of(undefined);

      component.ngOnInit();

      expect(component.selectedDrawing).toBe(undefined);
    });
  });

  describe('ngAfterViewInit', () => {
    it('should call selectInputText', () => {
      spyOn(component, 'selectInputText');

      component.ngAfterViewInit();

      expect(component.selectInputText).toHaveBeenCalled();
    });
  });

  describe('selectInputText', () => {
    it('should select the entire name of the drawing',() => {
      const drawingName = fixture.debugElement.query(By.css('#drawingName')).nativeElement;
      spyOn(drawingName, 'select');

      component.selectInputText();

      expect(drawingName.select).toHaveBeenCalled();
    });
  });

  describe('formControls', () => {
    it('Get form controls', () => {
      let formControls = component.formControls;

      expect(formControls.drawingName.value).toBe('MockSVGDrawing');
    });
  });

  describe('onClose', () => {
    it('Get selected drawing and set value on input', () => {
      const cancelButton = fixture.debugElement.query(By.css('.theme-button-secondary')).nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(component.submitted).toBeFalsy();
      expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledWith(false);
    });
  });

  describe('onCommit', () => {
    it('Toggle rename current drawing form and proceed with renaming', () => {
      stateService.checkDrawingNameExistance = (estimateId, newName) => of(false);
      component.renameDrawingForm.patchValue({ drawingName: 'Value' });

      const commitButton = fixture.debugElement.query(By.css('.btn-primary')).nativeElement as HTMLButtonElement;
      commitButton.click();

      expect(component.duplicateName).toBeFalsy();
      expect(component.submitted).toBeTruthy();
      expect(stateService.renameDrawing).toHaveBeenCalledTimes(1);
      expect(stateService.renameDrawing).toHaveBeenCalledWith(
        component.selectedDrawing.id,
        'Value',
        component.selectedDrawing.name
      );
      expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledWith(false);
    });

    it('Set duplicate name flag up', () => {
      stateService.checkDrawingNameExistance = (estimateId, newName) => of(true);
      component.renameDrawingForm.patchValue({ drawingName: 'Value' });

      const commitButton = fixture.debugElement.query(By.css('.btn-primary')).nativeElement as HTMLButtonElement;
      commitButton.click();

      expect(component.duplicateName).toBeTruthy();
      expect(component.submitted).toBeTruthy();
      expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(0);
    });
  });
});
