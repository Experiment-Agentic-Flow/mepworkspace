import { CdkTrapFocus } from '@angular/cdk/a11y';
import { TestBed } from '@angular/core/testing';
import { FormGroupDirective, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import {
  QuantityTakeoffItemDetailsFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffPanelFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffItemType, QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { Drawing, StatusType } from '@hcworkspace/shared/estimating/drawings/model';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AddTakeoffItemDetailsComponent } from '../add-takeoff-item-details/add-takeoff-item-details.component';
import { AddTakeoffItemQuantitiesComponent } from '../add-takeoff-item-quantities/add-takeoff-item-quantities.component';
import { TakeoffPanelComponent } from './quantity-takeoff-panel.component';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('TakeoffPanelComponent', () => {
  let commitTakeoffSubject: Subject<void>;
  let cancelTakeoffSubject: Subject<void>;
  let stateService: StateService;
  let quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade;

  beforeEach(async () => {
    commitTakeoffSubject = new Subject<void>();
    cancelTakeoffSubject = new Subject<void>();

    const drawing = {
      id: '1',
      name: 'drawing 1',
      connectFileId: '',
      userId: '',
      originalFileName: '',
      thumbnailPath: '',
      estimateId: '',
      scaleId: '',
      rotation: 0,
      drawingStatus: '',
      pageNumber: 0,
      order: 0,
      isConverting: false,
      createdDate: '',
      scale: undefined,
      isDigitalDrawing: false,
      isNoDrawing: false,
      status: StatusType.None,
      hasAnnotations: false,
    } as Drawing;

    const takeoffPanelFacade = MockService(QuantityTakeoffPanelFacade, {
      isQuantityTakeoffPanelOpen$: of(true),
      commitQuantityTakeoff$: commitTakeoffSubject.asObservable(),
      cancelQuantityTakeoff$: cancelTakeoffSubject.asObservable(),
    });

    const takeoffItemDetailFacade = MockService(QuantityTakeoffItemDetailsFacade, {
      quantityTakeoffItemDetails$: of(null),
      takeoffItemDescription$: of('test'),
      takeoffItemTypeUpdated$: of(QuantityTakeoffItemType.other),
      updateReferenceId() {},
    });

    quantityTakeoffItemQuantitiesFacade = MockService(QuantityTakeoffItemQuantitiesFacade, {
      annotationGroups$: of([]),
    });

    stateService = MockService(StateService, {
      annotationsSaved$: EMPTY,
      activeDrawing$: of(drawing),
      saveAnnotationGroups: () => {},
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              'quantityTakeoffFeature.addTakeoff.addTakeoffElement.addTakeoffElement': 'Add Takeoff Element',
              'quantityTakeoffFeature.addTakeoff.addTakeoffPanel.panelHeader': 'New Takeoff Item',
              'quantityTakeoffFeature.addTakeoff.addTakeoffPanel.addTakeoff': 'Add Takeoff',
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        ReactiveFormsModule,
      ],
      declarations: [
        TakeoffPanelComponent,
        SliderPanelComponent,
        MockDirective(CdkTrapFocus),
        MockDirective(SpinnerDirective),
        MockComponent(AddTakeoffItemDetailsComponent),
        MockComponent(AddTakeoffItemQuantitiesComponent),
        FormGroupDirective,
      ],
      providers: [
        { provide: QuantityTakeoffPanelFacade, useFactory: () => takeoffPanelFacade },
        provideMockStore({ initialState: {} }),
        { provide: QuantityTakeoffItemDetailsFacade, useFactory: () => takeoffItemDetailFacade },
        { provide: StateService, useFactory: () => stateService },
        { provide: QuantityTakeoffItemQuantitiesFacade, useFactory: () => quantityTakeoffItemQuantitiesFacade },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(TakeoffPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('ngOnDestroy', () => {
    it('should publish an action that the panel has been destroyed', () => {
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      const panelDestroyedSpy = jest.spyOn(takeoffPanelFacade, 'quantityTakeoffPanelDestroyed');
      const fixture = TestBed.createComponent(TakeoffPanelComponent);

      fixture.destroy();

      expect(panelDestroyedSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnInit', () => {
    it('should subscribe to the status of if the panel should be open or closed', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = false;
      fixture.detectChanges();

      expect(component.isOpen).toEqual(true);
    });

    it('should subscribe to commit takeoff and submit the form when it emits', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.formGroupRef = <any>{ onSubmit() {} };
      const onSubmitSpy = jest.spyOn(component.formGroupRef, 'onSubmit');

      commitTakeoffSubject.next();

      expect(onSubmitSpy).toHaveBeenCalled();
    });

    it('should subscribe to cancel takeoff close the slider when it emits', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      cancelTakeoffSubject.next();

      expect(component.isOpen).toEqual(false);
    });
  });

  describe('onPanelCloseClicked', () => {
    it('should close the panel and set the panel to closed in state and emit cancel clicked event', () => {
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      jest.spyOn(takeoffPanelFacade, 'quantityTakeoffPanelClosed').mockImplementation(() => {});

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      const sharedPanel = fixture.debugElement
        .query(By.directive(SliderPanelComponent))
        .injector.get(SliderPanelComponent);
      sharedPanel.close.emit();

      component.onPanelCloseClick();

      expect(component.isOpen).toEqual(false);
      expect(takeoffPanelFacade.quantityTakeoffPanelClosed).toHaveBeenCalled();
    });
  });

  describe('onCancelButtonClicked', () => {
    it('should close the panel and set the panel to closed in state and emit cancel clicked event', () => {
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      jest.spyOn(takeoffPanelFacade, 'quantityTakeoffPanelCancelled').mockImplementation(() => {});

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.isOpen = true;
      fixture.detectChanges();

      const cancelButton = fixture.debugElement.query(By.css('#cancelButton')).nativeElement as HTMLButtonElement;
      cancelButton.click();

      expect(component.isOpen).toEqual(false);
      expect(takeoffPanelFacade.quantityTakeoffPanelCancelled).toHaveBeenCalled();
    });
  });

  describe('onFormSubmit', () => {
    it('should not call saveAnnotationGroups if no annotation group has drawn and emit an event that the panel has been committed', () => {
      quantityTakeoffItemQuantitiesFacade.annotationGroups$ = of([]);
      const takeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      jest.spyOn(takeoffPanelFacade, 'quantityTakeoffPanelCommitted').mockImplementation(() => {});
      jest.spyOn(takeoffItemDetailsFacade, 'updateReferenceId').mockImplementation(() => {});
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.takeoffCommitted, 'emit').mockImplementation(() => {});

      const saveAnnotationGroupsSubject = new Subject<void>();
      component.saveAnnotationGroups$ = saveAnnotationGroupsSubject;

      saveAnnotationGroupsSubject.next();
      fixture.detectChanges();

      component.onFormSubmit();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
      expect(takeoffPanelFacade.quantityTakeoffPanelCommitted).toHaveBeenCalled();
      expect(stateService.saveAnnotationGroups).not.toHaveBeenCalled();
      expect(takeoffItemDetailsFacade.updateReferenceId).not.toHaveBeenCalled();
    });

    it('should call saveAnnotationGroups if annotation group has drawn', () => {
      quantityTakeoffItemQuantitiesFacade.annotationGroups$ = of([<any>{ id: '1', name: 'group 1', annotations: [] }]);

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const takeoffItemDetailsFacade = TestBed.inject(QuantityTakeoffItemDetailsFacade);
      jest.spyOn(takeoffItemDetailsFacade, 'updateReferenceId').mockImplementation(() => {});
      const component = fixture.componentInstance;
      jest.spyOn(component.takeoffCommitted, 'emit').mockImplementation(() => {});

      const saveAnnotationGroupsSubject = new Subject<void>();
      component.saveAnnotationGroups$ = saveAnnotationGroupsSubject;

      saveAnnotationGroupsSubject.next();
      fixture.detectChanges();

      component.onFormSubmit();

      expect(component.addTakeoffInProgress).toBeTruthy();
      expect(stateService.saveAnnotationGroups).toHaveBeenCalled();
      expect(takeoffItemDetailsFacade.updateReferenceId).toHaveBeenCalled();
    });
  });

  describe('annotationsSaved$', () => {
    it('should emit an event that the panel has been committed after annotation has been saved when addTakeoff in progress', () => {
      stateService.annotationsSaved$ = of(<any>{ annotationGroupIds: ['1'] });
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      jest.spyOn(takeoffPanelFacade, 'quantityTakeoffPanelCommitted').mockImplementation(() => {});

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.takeoffCommitted, 'emit').mockImplementation(() => {});

      component.addTakeoffInProgress = true;
      fixture.detectChanges();

      expect(component.takeoffCommitted.emit).toHaveBeenCalled();
      expect(takeoffPanelFacade.quantityTakeoffPanelCommitted).toHaveBeenCalled();
    });

    it('should not emit an event that the panel has been committed after annotation has been saved when addTakeoff not in progress', () => {
      stateService.annotationsSaved$ = of(<any>{ annotationGroupIds: ['1'] });
      const takeoffPanelFacade = TestBed.inject(QuantityTakeoffPanelFacade);
      jest.spyOn(takeoffPanelFacade, 'quantityTakeoffPanelCommitted').mockImplementation(() => {});

      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.takeoffCommitted, 'emit').mockImplementation(() => {});

      component.addTakeoffInProgress = false;
      fixture.detectChanges();

      expect(component.takeoffCommitted.emit).not.toHaveBeenCalled();
      expect(takeoffPanelFacade.quantityTakeoffPanelCommitted).not.toHaveBeenCalled();
    });
  });

  describe('onItemTypeChange', () => {
    it('should show Quantities section on clicking any Item Type', () => {
      const fixture = TestBed.createComponent(TakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      expect(component.showTakeoffQuantitiesSection).toBeFalsy();

      component.onItemTypeChange('window');
      expect(component.showTakeoffQuantitiesSection).toBeTruthy();

      component.onItemTypeChange('other');
      expect(component.showTakeoffQuantitiesSection).toBeTruthy();
    });
  });

  it('should display takeoff element text for header and buttton', () => {
    const fixture = TestBed.createComponent(TakeoffPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isAddTakeoffElement = true;
    expect(component.headerTitle).toBe('Add Takeoff Element');
    expect(component.buttonText).toBe('Add Takeoff Element');
  });

  it('should display default takeoff text for header and button', () => {
    const fixture = TestBed.createComponent(TakeoffPanelComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    component.isAddTakeoffElement = false;
    expect(component.headerTitle).toBe('New Takeoff Item');
    expect(component.buttonText).toBe('Add Takeoff');
  });
});
