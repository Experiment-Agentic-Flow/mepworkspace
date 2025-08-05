import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TakeoffAutoFittingsToggleComponent } from '@hcworkspace/hcui/takeoff/automatic-fittings/feature';
import { TakeoffPanelComponent, MEPFormTemplateDirective } from '@hcworkspace/hcui/takeoff/core/feature';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StoreModule } from '@ngrx/store';
import { MockComponent, MockDirective, MockService, ngMocks } from 'ng-mocks';
import { HvacTakeoffTabComponent } from '../hvac-takeoff-tab/hvac-takeoff-tab.component';
import { HvacTakeoffPanelComponent } from './hvac-takeoff-panel.component';
import { HvacTakeoffFacade } from '@hcworkspace/hcui/takeoff/hvac/data-access';
import { HvacTakeoffToolbarComponent } from '../hvac-takeoff-toolbar/hvac-takeoff-toolbar.component';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';
import { HvacDimensionsTabComponent } from '../hvac-dimensions-tab/hvac-dimensions-tab.component';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

describe('HvacTakeoffPanelComponent', () => {
  const hvacTakeoffFacade = MockService(HvacTakeoffFacade);
  const coreTakeoffFacade = MockService(CoreTakeoffFacade, { activeTakeoff$: of({} as any) });

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        StoreModule.forRoot({})
      ],
      declarations: [
        HvacTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(HvacTakeoffTabComponent),
        MockDirective(MEPFormTemplateDirective),
        MockComponent(TakeoffAutoFittingsToggleComponent),
        MockComponent(HvacTakeoffToolbarComponent),
        MockComponent(ItemDescriptionComponent),
        MockComponent(HvacDimensionsTabComponent)
      ],
      providers: [
        { provide: HvacTakeoffFacade, useFactory: () => hvacTakeoffFacade },
        { provide: CoreTakeoffFacade, useFactory: () => coreTakeoffFacade },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should set the active takeoff', () => {
      const activeTakeoff = {id:"123456", description: "new description" }
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = of(activeTakeoff as any);
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      fixture.detectChanges();

      expect(fixture.componentInstance.takeoffDetail).toBe(<any>activeTakeoff);
    });

    it('should set the activeToolbarOption back to dimensions when takeoff is cancelled', () => {
      const activeTakeoff = {id:"123456", description: "new description" }
      const activeTakeoffSubject = new BehaviorSubject(activeTakeoff);
      const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
      coreTakeoffFacade.activeTakeoff$ = activeTakeoffSubject.asObservable() as any;
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Takeoff;

      activeTakeoffSubject.next({id:"" } as any)

      fixture.detectChanges();

      expect(component.activeToolbarOption).toBe(HvacTakeoffToolbarOptions.Dimensions);
    });
  });



  it('should display item description', () => {
    const expectedDescription = 'item-description';
    const coreTakeoffFacade = TestBed.inject(CoreTakeoffFacade);
    coreTakeoffFacade.activeTakeoff$ = of({ description: expectedDescription } as any);

    const expectedForm = new FormGroup({});

    const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
    fixture.detectChanges();

    const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
    ngMocks.render(mockDirective, mockDirective, expectedForm);

    const descriptionComponent = fixture.debugElement
      .query(By.directive(ItemDescriptionComponent))
      .injector.get(ItemDescriptionComponent);

    expect(descriptionComponent.description).toBe(expectedDescription);
  });

  it('should set a translated panel title', () => {
    const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
    fixture.detectChanges();

    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('coreTakeoffFeature.takeoffPanel.takeoffItem');
  });

  it('should onTakeoffItemCommitted', () => {
    const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
    const component = fixture.componentInstance;
    jest.spyOn(hvacTakeoffFacade, 'takeoffCommitted');

    const annotationGroups: AnnotationGroup[] = <any>[
        {
          id: 'ann_12345',
          estimateLineItemId: '123',
          annotations: [{ id: '5678' }],
        },
      ];

    fixture.detectChanges();
    component.onTakeoffItemCommitted(annotationGroups);

    expect(hvacTakeoffFacade.takeoffCommitted).toHaveBeenCalledWith(annotationGroups);
  });

  describe('HvacTakeoffToolbarComponent', () => {
    it('should set the active toolbar to dimesnsions on initialise', () => {
      const expectedForm = new FormGroup({});
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let toolbarComponent = fixture.debugElement
        .query(By.directive(HvacTakeoffToolbarComponent))
        .injector.get(HvacTakeoffToolbarComponent);
      expect(toolbarComponent.activeToolbarOption).toBe(HvacTakeoffToolbarOptions.Dimensions);
    });
  });

  describe('HvacDimensionsTabComponent', () => {
    it('should set is required to true and takeoffForm to the form', () => {
      const expectedForm = new FormGroup({});
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      const dimensionsComponent = fixture.debugElement
        .query(By.directive(HvacDimensionsTabComponent))
        .injector.get(HvacDimensionsTabComponent);

      expect(dimensionsComponent.isRequired).toBe(true);
      expect(dimensionsComponent.takeoffForm).toBe(expectedForm);
    });

    it('should be shown when the activeToolbarOption is dimensions', () => {
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, {});

      const dimensionsComponent = fixture.debugElement
      .query(By.css('#hvacDimensionsTabContainer')).nativeElement;

      expect(dimensionsComponent.hidden).toEqual(false);
    });

    it('should not be shown when the activeToolbarOption is not dimensions', () => {
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Takeoff

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, {});

      const dimensionsComponent = fixture.debugElement
      .query(By.css('#hvacDimensionsTabContainer')).nativeElement;

      expect(dimensionsComponent.hidden).toEqual(true);
    });
  });

  describe('HvacTakeoffTabComponent', () => {
    it('should set is required to true', () => {
      const expectedForm = new FormGroup({});
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, expectedForm);

      let takeoffTabComponent = fixture.debugElement
        .query(By.directive(HvacTakeoffTabComponent))
        .injector.get(HvacTakeoffTabComponent);

      expect(takeoffTabComponent.takeoffForm).toBe(expectedForm);
    });

    it('should be shown when the activeToolbarOption is takeoff', () => {
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Takeoff

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, {});

      const takeoffComponent = fixture.debugElement
      .query(By.css('#hvacTakeoffTabContainer')).nativeElement;

      expect(takeoffComponent.hidden).toEqual(false);
    });

    it('should not be shown when the activeToolbarOption is not takeoff', () => {
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      component.activeToolbarOption = HvacTakeoffToolbarOptions.Dimensions
      fixture.detectChanges();

      const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
      ngMocks.render(mockDirective, mockDirective, {});

      const takeoffComponent = fixture.debugElement
      .query(By.css('#hvacTakeoffTabContainer')).nativeElement;

      expect(takeoffComponent.hidden).toEqual(true);
    });
  });

  describe('onactiveToolbarOptionChange', () => {
    it('should set the activeToolbarOption', () => {
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;

      component.onActiveToolbarOptionChange(HvacTakeoffToolbarOptions.Takeoff);

      expect(component.activeToolbarOption).toEqual(HvacTakeoffToolbarOptions.Takeoff);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe observables', () => {
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('get toolbarOptions', () => {
    it('should return the HvacTakeoffToolbarOptions enumerator', async () => {
      const fixture = TestBed.createComponent(HvacTakeoffPanelComponent);
      const component = fixture.componentInstance;
      const value = component.toolbarOptions;

      expect(typeof value).toBe(typeof HvacTakeoffToolbarOptions);
    });
  });

});

