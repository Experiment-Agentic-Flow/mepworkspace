import { ComponentFixture, TestBed } from '@angular/core/testing';
import {} from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsCanvasBaseComponent } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { ActiveCanvasService } from '@hcworkspace/shared/canvas-framework/util';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { SpinnerDirective } from '@hcworkspace/shared/legacy/ui';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EcuiGraphicalTakeoffComponent } from './ecui-graphical-takeoff.component';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { UnitDto, UnitRepository, UnitTypeDto } from '@hcworkspace/ecui/shared/units/data-access';

describe('EcuiGraphicalTakeoffComponent', () => {
  let activeCanvasService: ActiveCanvasService;
  let component: EcuiGraphicalTakeoffComponent;
  let fixture: ComponentFixture<EcuiGraphicalTakeoffComponent>;

  const unitTypeDto = new UnitTypeDto('1', 'unitTypeName');

  function createUnitDto(code: string, name: string, unitTypeId?: string) {
    const dto = new UnitDto();
    dto.code = code;
    dto.name = name;
    dto.unitTypeId = unitTypeId;
    return dto;
  }

  const repositoryByKeyForUnits = UnitRepository.loadFromUnitsAndTypes(
    [createUnitDto('unitCode', 'unitName', unitTypeDto.id), createUnitDto('m', 'Meter'), createUnitDto('ft', 'Feet')],
    [unitTypeDto],
    'Number'
  );

  const drawingsCanvasBaseComponent = {
    isAnnotationPropertiesOpen$() {
      return of(false);
    },
  }


  beforeEach(async () => {
    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);

    const navigationFacadeStub = MockService(NavigationFacade);
    const toastServiceStub = MockService(ToastService);
    const stateServiceStub = MockService(StateService, {
      cancelCurrentTakeoff: () => {},
      selectedEstimateItem$: of(),
    });

    const annotationsFacadeStub = MockService(AnnotationsFacade);

    const unitRepositoryStub = <any>{
      getRepositoryByKey: () => {
        return repositoryByKeyForUnits;
      },
      getUnits: () => {
        return of([]);
      },
    };

    await TestBed.configureTestingModule({
      declarations: [
        EcuiGraphicalTakeoffComponent,
        MockComponent(DrawingsCanvasBaseComponent),
        MockDirective(SpinnerDirective),
      ],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacadeStub },
        { provide: NavigationFacade, useFactory: () => navigationFacadeStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    // component.canvasBase = drawingsCanvasBaseComponent as any;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onCanvasCallback', () => {
    it('should call saveAnnotationGroup when the callback is endRunCallback', () => {
      spyOn(component, 'saveAnnotationGroup');
      const updateGroup = <any>{
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      };
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.endRunCallBack, data: updateGroup });

      expect(component.saveAnnotationGroup).toHaveBeenCalledWith(updateGroup);
    });

    it('should call saveAnnotationGroupsByAction on the annotations Facade when the callback is saveAnnotationGroupsCallBack', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroupsByAction');
      const updateGroup = {
        annotationGroup: { annotations: [{ takeoffId: 'test-takeoff-id' }] },
      } as AnnotationGroupSaveObject;
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: [updateGroup] });

      expect(annotationsFacade.saveAnnotationGroupsByAction).toHaveBeenCalledWith([updateGroup]);
    });

    it('should not call saveAnnotationGroupsByAction on the annotations Facade when the callback is saveAnnotationGroupsCallBack and data does not contain groups to save', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveAnnotationGroupsByAction');
      component.onCanvasCallback({ name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack, data: [] });

      expect(annotationsFacade.saveAnnotationGroupsByAction).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationGroup', () => {
    it('should call annotationsFacade.saveNonTakeoffAnnotations with the annotationGroup', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      const annotationGroup = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.onCanvasLineItemAnnotationsUpdated({ annotationGroup });

      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(annotationGroup);
    });
  });

  describe('saveAnnotationGroup', () => {
    it('should call graphicalTakeoff facade after populating estimateLineItemId', () => {
      const annotationsFacade = TestBed.inject(AnnotationsFacade);
      spyOn(annotationsFacade, 'saveNonTakeoffAnnotations');
      const group = {
        annotations: [{ takeoffId: 'test-takeoff-id' }],
      } as AnnotationGroup;
      component.saveAnnotationGroup(group);

      expect(annotationsFacade.saveNonTakeoffAnnotations).toHaveBeenCalledWith(group);
    });
  });

  describe('onToggleSpinner()', () => {
    it('should show the spinner', () => {
      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isSpinnerVisible = false;

      component.onToggleSpinner(true);

      expect(component.isSpinnerVisible).toBe(true);
    });

    it('should hide the spinner', () => {
      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.isSpinnerVisible = true;

      component.onToggleSpinner(false);

      expect(component.isSpinnerVisible).toBe(false);
    });
  });

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
      component = fixture.componentInstance;

      const stateService = TestBed.inject(StateService);
      spyOn(stateService, 'cancelCurrentTakeoff');

      component.onCancelCurrentTakeoff();

      expect(stateService.cancelCurrentTakeoff).toHaveBeenCalled();
    });
  });

  // describe('onAnnotationPropertiesCancelled', () => {
  //   it('should set isAnnotationPropertiesOpen false value on onAnnotationPropertiesCancelled()', () => {
  //     const fixture = TestBed.createComponent(EcuiGraphicalTakeoffComponent);
  //     component = fixture.componentInstance;

  //     const drawingsCanvasBaseComponent = jasmine.createSpyObj('DrawingsCanvasBaseComponent', ['isAnnotationPropertiesOpen$']);
  //     // component.canvasBase = drawingsCanvasBaseComponent;
  //     // component.canvasBase.isAnnotationPropertiesOpen$ = of(true);
  //     // component.ngAfterViewInit();
  //     fixture.detectChanges();
  //     // flush();
      
  //     let isOpen: boolean;
  //     component.isAnnotationPropertiesOpen$.subscribe((open) => (isOpen = open))
      
  //     component.onAnnotationPropertiesCancelled();
      
  //     expect(isOpen).toBeFalsy();

  //     // component.onAnnotationPropertiesCancelled();



  //     // drawingsCanvasBaseComponent.and.returnValue(of(true));
  //   // spyOnProperty(component.canvasBase, 'isAnnotationPropertiesOpen', 'get')
  //   // spyOn(drawingsCanvasBaseComponent, 'isAnnotationPropertiesOpen').and.returnValue(of(true));
    

  //     // component.canvasBase.isAnnotationPropertiesOpen.next(false);

  //   });
  // });
});
