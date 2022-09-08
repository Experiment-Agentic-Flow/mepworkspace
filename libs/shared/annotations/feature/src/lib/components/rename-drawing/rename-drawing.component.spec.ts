import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, FormBuilder } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockModule, MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { RenameDrawingComponent } from './rename-drawing.component';

describe('RenameDrawingComponent', () => {
  let component: RenameDrawingComponent;
  let fixture: ComponentFixture<RenameDrawingComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  let annotationsFacade: AnnotationsFacade;
  let stateService: StateService;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade);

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
      checkDrawingNameExistance: (drawingId: string, newName: string): Observable<boolean> => of(false),
      renameCurrentDrawing(drawingId: string, newName: string, oldName: string) {},
    };

    await TestBed.configureTestingModule({
      imports: [
        FormsModule, TranslocoTestingModule, MockModule(DxPopupModule) 
      ],
      declarations: [RenameDrawingComponent],
      providers: [
        FormBuilder,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: StateService, useFactory: () => stateService },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RenameDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () =>{
    it('Get selected drawing and set value on input',()=> {
      component.ngOnInit();

      expect(component.selectedDrawing.id).toBe('mockDrawingId1');
      expect(component.renameDrawingForm.value.drawingName).toBe('MockSVGDrawing');
    });

    it('Get selected drawing and it is undefined',()=> {
      stateService.selectedDrawing$ = of(undefined);
      
      component.ngOnInit();

      expect(component.selectedDrawing).toBe(undefined);
    });
  });

  describe('formControls', () => {
    it('Get form controls', ()=> {
      let formControls = component.formControls;

      expect(formControls.drawingName.value).toBe('MockSVGDrawing');
    });
  });

  describe('onClose', () =>{
    it('Get selected drawing and set value on input',()=> {
      spyOn(annotationsFacade,'toggleRenameCurrentDrawingForm').and.callFake(()=> {});
      
      component.onClose();

      expect(component.submitted).toBeFalsy();
      expect(annotationsFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      expect(annotationsFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledWith(false);
    });
  });

  describe('onCommit', () =>{
    it('Toggle rename current drawing form and proceed with renaming',()=> {
      spyOn(annotationsFacade,'toggleRenameCurrentDrawingForm').and.callFake(()=> {});
      spyOn(stateService,'renameCurrentDrawing');
      component.renameDrawingForm.patchValue({ name: 'Value' });
      
      component.onCommit();

      expect(component.duplicateName).toBeFalsy();
      expect(component.submitted).toBeTruthy();
      expect(stateService.renameCurrentDrawing).toHaveBeenCalledTimes(1);
      expect(annotationsFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      expect(annotationsFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledWith(false);
    });

    it('Set duplicate name flag up',()=> {
      stateService.checkDrawingNameExistance = (estimateId, newName) => of(true);
      spyOn(annotationsFacade,'toggleRenameCurrentDrawingForm').and.callFake(()=> {});
      component.renameDrawingForm.patchValue({ name: 'Value' });
      
      component.onCommit();

      expect(component.duplicateName).toBeTruthy();
      expect(component.submitted).toBeTruthy();
      expect(annotationsFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(0);
    });
  });
});
