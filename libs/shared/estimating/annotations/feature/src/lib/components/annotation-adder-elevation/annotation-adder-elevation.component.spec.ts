import { ComponentFixture, fakeAsync, flush, TestBed, tick } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { of } from 'rxjs';
import { AnnotationAdderElevationComponent } from './annotation-adder-elevation.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ElementRef, signal } from '@angular/core';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import {
  CanvasSettings,
  GraphicalTakeoffSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';

describe('AnnotationAdderElevationComponent', () => {
  let component: AnnotationAdderElevationComponent;
  let fixture: ComponentFixture<AnnotationAdderElevationComponent>;
  let sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi;

  beforeEach(async () => {
    let annotationsFacadeStub: AnnotationsFacade = <any>{
      selectedAnnotationsAdderElevation$: of(),
      selectedAnnotationHasAdderOrElevation$: of(),
      selectedAnnotationAdderElevationChanged() {},
    };

    sharedGraphicalTakeoffSettingsApi = MockService(SharedGraphicalTakeoffSettingsApi, {
      get canvasSettings$() {
        return of({ verticalLength: 'Elevation' } as CanvasSettings);
      },
      canvasSettings: signal({} as CanvasSettings),

      graphicalTakeoffSettings$: of({} as GraphicalTakeoffSettings),
      graphicalTakeoffSettings: signal({} as GraphicalTakeoffSettings),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffSettingsApi);

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        ReactiveFormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [AnnotationAdderElevationComponent],
      providers: [
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: SharedGraphicalTakeoffSettingsApi, useValue: sharedGraphicalTakeoffSettingsApi },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    component = fixture.componentInstance;
    const element = document.createElement('input');
    component.editAdderElevation = new ElementRef<any>(element);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('canvasSettings$ should return vertical length of the user settings', () => {
    jest
      .spyOn(sharedGraphicalTakeoffSettingsApi, 'canvasSettings$', 'get')
      .mockReturnValue(of({ verticalLength: 'Elevation' } as CanvasSettings));
    fixture = TestBed.createComponent(AnnotationAdderElevationComponent);
    component = fixture.componentInstance;
    const element = document.createElement('input');
    component.editAdderElevation = new ElementRef<any>(element);
    fixture.detectChanges();

    expect(component.adderElevationMode).toEqual('Elevation');
  });

  it('should set adder or elevation value for selected annotation', fakeAsync(() => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationsAdderElevation$ = of([12]);

    component.ngAfterViewInit();
    fixture.detectChanges();
    flush();

    expect(component.adderElevationControl.value).toEqual(12);
  }));

  it('should NOT set adder or elevation value for selected annotation if multiple values present', fakeAsync(() => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationsAdderElevation$ = of([12, 13, 14]);

    component.ngAfterViewInit();
    fixture.detectChanges();
    flush();

    expect(component.hasDifferentAddersOrElevations).toBe(true);
    expect(component.adderElevationControl.value).toEqual('');
  }));

  it('should NOT show form if selected annotation if has no adders or elevation ', fakeAsync(() => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationsAdderElevation$ = of([]);

    component.ngAfterViewInit();
    fixture.detectChanges();
    flush();

    expect(component.showAdderElevationForm).toBe(false);
  }));

  it("should set 'adder' string for selected annotation and apply validators", fakeAsync(() => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationHasAdderOrElevation$ = of('adder');
    jest.spyOn(component.adderElevationControl, 'setValidators');
    component.ngAfterViewInit();
    fixture.detectChanges();
    flush();

    expect(component.selectedAnnotationAdderElevationString).toBe('adder');
    expect(component.adderElevationControl.setValidators).toHaveBeenCalled();
    expect(component.editAdderElevation.nativeElement.min).toEqual('0');
  }));

  it("should set 'elevation' string for selected annotation and apply validators", fakeAsync(() => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.selectedAnnotationHasAdderOrElevation$ = of('elevation');
    jest.spyOn(component.adderElevationControl, 'setValidators');
    component.ngAfterViewInit();
    fixture.detectChanges();
    flush();

    expect(component.selectedAnnotationAdderElevationString).toBe('elevation');
    expect(component.adderElevationControl.setValidators).toHaveBeenCalled();
    expect(component.editAdderElevation.nativeElement.min).toEqual('-9999');
  }));

  describe('adderElevationLabel', () => {
    it("should return adder label when the selected annotation's string is adder", () => {
      component.selectedAnnotationAdderElevationString = 'adder';
      component.adderElevationMode = 'Adder';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      component.adderElevationLabel;
      fixture.detectChanges();

      expect(translocoService.translate).toHaveBeenCalledWith('sharedAnnotations.annotationDetails.adderLabel');
    });
    it("should return elevation label when the selected annotation's string is elevation", () => {
      component.selectedAnnotationAdderElevationString = 'elevation';
      component.adderElevationMode = 'Adder';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      component.adderElevationLabel;
      fixture.detectChanges();

      expect(translocoService.translate).toHaveBeenCalledWith('sharedAnnotations.annotationDetails.elevationLabel');
    });
    it("should return adder label when the selected annotation's string is null and user preference is adder", () => {
      component.selectedAnnotationAdderElevationString = null;
      component.adderElevationMode = 'Adder';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      component.adderElevationLabel;
      fixture.detectChanges();

      expect(translocoService.translate).toHaveBeenCalledWith('sharedAnnotations.annotationDetails.adderLabel');
    });
    it("should return Elevation label when the selected annotation's string is null and user preference is elevation", () => {
      component.selectedAnnotationAdderElevationString = null;
      component.adderElevationMode = 'Elevation';
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate');

      component.adderElevationLabel;
      fixture.detectChanges();

      expect(translocoService.translate).toHaveBeenCalledWith('sharedAnnotations.annotationDetails.elevationLabel');
    });
  });

  describe('adderElevation input keyup event', () => {
    it('should call selectedAnnotationAdderElevationChanged on the annotation facade if the form is valid', fakeAsync(() => {
      const event = new KeyboardEvent('keyup', {});
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(annotationFacade, 'selectedAnnotationAdderElevationChanged');
      component.ngAfterViewInit();
      fixture.detectChanges();
      component.updateAdderElevationForm.controls['editAdderOrElevationValue'].setValue('9');
      component.editAdderElevation.nativeElement.dispatchEvent(event);
      tick(1000);
      expect(annotationFacade.selectedAnnotationAdderElevationChanged).toHaveBeenCalled();
    }));

    it('should call selectedAnnotationAdderElevationChanged with preferred vertical length on the annotation facade if the form is valid', fakeAsync(() => {
      const event = new KeyboardEvent('keyup', {});
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(annotationFacade, 'selectedAnnotationAdderElevationChanged');
      annotationFacade.selectedAnnotationHasAdderOrElevation$ = of(null);
      component.adderElevationMode = 'Elevation';
      component.ngAfterViewInit();
      fixture.detectChanges();
      component.updateAdderElevationForm.controls['editAdderOrElevationValue'].setValue('15');
      component.editAdderElevation.nativeElement.dispatchEvent(event);
      tick(1000);
      expect(annotationFacade.selectedAnnotationAdderElevationChanged).toHaveBeenCalledWith(15, 'elevation');
    }));

    it('should not call selectedAnnotationAdderElevationChanged on the annotation facade if the form is not valid', fakeAsync(() => {
      const event = new KeyboardEvent('keyup', {});
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      jest.spyOn(annotationFacade, 'selectedAnnotationAdderElevationChanged');
      annotationFacade.selectedAnnotationHasAdderOrElevation$ = of('adder');
      component.ngAfterViewInit();
      fixture.detectChanges();
      component.updateAdderElevationForm.controls['editAdderOrElevationValue'].setValue('');
      component.editAdderElevation.nativeElement.dispatchEvent(event);
      tick(1000);
      expect(annotationFacade.selectedAnnotationAdderElevationChanged).not.toHaveBeenCalled();
    }));
  });
});
