import { signal, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationUpdateHelper } from '@hcworkspace/shared/estimating/annotations/util';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { CanvasSettings, verticalLength } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { AnnotationAdderElevationComponent } from './annotation-adder-elevation.component';

describe('AnnotationAdderElevationComponent', () => {
  let component: AnnotationAdderElevationComponent;
  let fixture: ComponentFixture<AnnotationAdderElevationComponent>;
  let sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi;
  let annotationsFacade: AnnotationsFacade;

  beforeEach(async () => {
    annotationsFacade = MockService(AnnotationsFacade, {
      selectedAnnotationGroups: signal([]),
      selectedAnnotationIds: signal([]),
      selectedAnnotationsAdderElevation: signal([]),
      selectedAnnotationHasAdderOrElevation: signal(null),
      scheduleAnnotationGroupsUpdate: jest.fn(),
      updateHelper: MockService(AnnotationUpdateHelper, {
        updateGroup_setAdderOrElevation: jest.fn(),
      }),
    });

    sharedGraphicalTakeoffSettingsApi = MockService(SharedGraphicalTakeoffSettingsApi, {
      canvasSettings: signal({ verticalLength: verticalLength.adder } as CanvasSettings),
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
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: SharedGraphicalTakeoffSettingsApi, useValue: sharedGraphicalTakeoffSettingsApi },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AnnotationAdderElevationComponent);

    component = fixture.componentInstance;
    jest.spyOn(component.formControl, 'setValidators');

    fixture.detectChanges();
  }

  it('canvasSettings$ should return vertical length of the user settings', () => {
    jest
      .spyOn(sharedGraphicalTakeoffSettingsApi, 'canvasSettings')
      .mockImplementation(signal({ verticalLength: 'Elevation' } as CanvasSettings));

    createComponent();

    expect(component.mode()).toEqual(verticalLength.elevation);
  });

  it('should set adder or elevation value for selected annotation', () => {
    jest.spyOn(annotationsFacade, 'selectedAnnotationsAdderElevation').mockImplementation(signal([12]));

    createComponent();

    expect(component.formControl.value).toEqual(12);
  });

  it('should NOT set adder or elevation value for selected annotation if multiple values present', () => {
    jest.spyOn(annotationsFacade, 'selectedAnnotationsAdderElevation').mockImplementation(signal([12, 13, 14]));

    createComponent();

    expect(component.formControl.value).toEqual(undefined);
  });

  it("should set 'adder' string for selected annotation and apply validators", () => {
    annotationsFacade.selectedAnnotationHasAdderOrElevation = signal('adder');

    createComponent();

    expect(component.formControl.setValidators).toHaveBeenCalled();
    expect(component.minValue()).toEqual(0);
  });

  it("should set 'elevation' string for selected annotation and apply validators", () => {
    annotationsFacade.selectedAnnotationHasAdderOrElevation = signal('elevation');

    createComponent();

    expect(component.formControl.setValidators).toHaveBeenCalled();
    expect(component.minValue()).toEqual(-9999);
  });

  describe('adderElevation input keyup event', () => {
    it('should update elevation when input value changes', () => {
      const selectedAnnotationGroups = signal([{ id: 'test-group-id' }] as AnnotationGroup[]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedAnnotationGroups);
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['annotation-id-1']));
      jest
        .spyOn(sharedGraphicalTakeoffSettingsApi, 'canvasSettings')
        .mockImplementation(signal({ verticalLength: 'Elevation' } as CanvasSettings));

      createComponent();
      component.formControl.setValue(9);
      fixture.detectChanges();

      expect(annotationsFacade.scheduleAnnotationGroupsUpdate).toHaveBeenCalledWith(
        selectedAnnotationGroups(),
        expect.any(Function)
      );
      const updateFn = (annotationsFacade.scheduleAnnotationGroupsUpdate as jest.Mock).mock.calls[0][1];
      const group = { id: 'test-group-id' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setAdderOrElevation).toHaveBeenCalledWith(
        group,
        ['annotation-id-1'],
        'elevation',
        9
      );
    });

    it('should update adder when input value changes', () => {
      const selectedAnnotationGroups = signal([{ id: 'test-group-id' }] as AnnotationGroup[]);
      jest.spyOn(annotationsFacade, 'selectedAnnotationGroups').mockImplementation(selectedAnnotationGroups);
      jest.spyOn(annotationsFacade, 'selectedAnnotationIds').mockImplementation(signal(['annotation-id-1']));

      annotationsFacade.selectedAnnotationHasAdderOrElevation = signal('adder');

      createComponent();
      component.formControl.setValue(15);
      fixture.detectChanges();

      expect(annotationsFacade.scheduleAnnotationGroupsUpdate).toHaveBeenCalledWith(
        selectedAnnotationGroups(),
        expect.any(Function)
      );
      const updateFn = (annotationsFacade.scheduleAnnotationGroupsUpdate as jest.Mock).mock.calls[0][1];
      const group = { id: 'test-group-id' } as AnnotationGroup;
      updateFn(group);
      expect(annotationsFacade.updateHelper.updateGroup_setAdderOrElevation).toHaveBeenCalledWith(
        group,
        ['annotation-id-1'],
        'adder',
        15
      );
    });

    it('should not update adder or elevation if the form is not valid', () => {
      annotationsFacade.selectedAnnotationHasAdderOrElevation = signal('adder');

      createComponent();
      component.formControl.setValue(undefined);
      fixture.detectChanges();

      expect(annotationsFacade.scheduleAnnotationGroupsUpdate).not.toHaveBeenCalled();
    });
  });
});
