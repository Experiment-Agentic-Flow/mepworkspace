import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { StateService } from '../../application-services/state.service';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { StyleSelectorComponent } from './style-selector.component';

describe('StyleSelectorComponent', () => {
  let component: StyleSelectorComponent;
  let fixture: ComponentFixture<StyleSelectorComponent>;

  const stylesFacadeStub = MockService({
    companyStyles$: of(),
    jobStyles$: of(),
  });

  const stateServiceStub = MockService(StateService, {
    isIndustrySelectionEnabled$: EMPTY,
  });

  const router: Router = <any>{
    navigate() {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        FormsModule,
        RouterTestingModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot(),
      ],
      declarations: [StyleSelectorComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should set _selectedStyle for the input selectedStyle', () => {
      const COMPANY_STYLES_MOCK = <any>[{ id: '1', name: 'company-style-1' }];

      const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(false);

      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.companyStyles$ = of(COMPANY_STYLES_MOCK);

      createComponent();
      component.selectedStyleId = null;
      component.ngOnChanges({ selectedStyle: new SimpleChange(null, 'test-style-Id', true) });

      expect(component.selectedStyleId).toEqual('test-style-Id');
    });

    it('should set _selectedStyle for the input selectedStyle is empty', () => {
      createComponent();
      component.selectedStyleId = null;
      component.selectedStyle = null;
      component.ngOnChanges({ selectedStyle: new SimpleChange(null, null, true) });

      expect(component.selectedStyleId).toEqual('default');
    });
  });

  it('setupStyles() should set company styles if industry selection feature is not enabled', () => {
    const COMPANY_STYLES_MOCK = <any>[{ id: '1', name: 'company-style-1' }];

    const stateService = TestBed.inject(StateService);
    stateService.isIndustrySelectionEnabled$ = of(false);

    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.companyStyles$ = of(COMPANY_STYLES_MOCK);

    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.filteredStyles).toEqual(COMPANY_STYLES_MOCK);
  });

  it('setupStyles() should set job styles if industry selection feature is enabled', () => {
    const JOB_STYLES_MOCK = <any>[{ id: '1', jobId: 'job-id-1', name: 'job-style-1' }];

    const stateService = TestBed.inject(StateService);
    stateService.isIndustrySelectionEnabled$ = of(true);

    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.jobStyles$ = of(JOB_STYLES_MOCK);

    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.filteredStyles).toEqual(JOB_STYLES_MOCK);
  });

  it('onStyleSelectionChanged should emit styleSelectionChanged event', () => {
    createComponent();
    spyOn(component.styleSelectionChanged, 'emit');
    component.onStyleSelectionChanged(<any>{ id: 'style1' });
    expect(component.styleSelectionChanged.emit).toHaveBeenCalledWith('style1');
  });

  it('should call onManageStyleClicked', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    createComponent();
    component.onManageStyleClicked();
    fixture.detectChanges();

    expect(routerSpy).toHaveBeenCalledWith(['/settings'], {
      state: { tabName: 'stylesList', isJobStyleLevelVisible: true },
    });
  });

  it('openStyleSelector() should open styleComponent', () => {
    const COMPANY_STYLES_MOCK = <any>[{ id: '1', name: 'company-style-1' }];

    const stateService = TestBed.inject(StateService);
    stateService.isIndustrySelectionEnabled$ = of(false);

    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.companyStyles$ = of(COMPANY_STYLES_MOCK);

    createComponent();
    const styleSpy = spyOn(component.styleComponent, 'open');
    component.openStyleSelector();
    fixture.detectChanges();

    expect(styleSpy).toHaveBeenCalledTimes(1);
  });

  it('onStyleClosed() should blur styleComponent', () => {
    createComponent();
    const styleSpy = spyOn(component.styleComponent, 'blur');
    component.onStyleClosed();
    fixture.detectChanges();

    expect(styleSpy).toHaveBeenCalledTimes(1);
  });

  describe('style filtering', () => {
    it('should filter styles based on filter text and return filtered list', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(false);

      stylesFacadeStub.companyStyles$ = of([
        { id: 'styleId1', name: 'style1' },
        { id: 'styleId2', name: 'style2' },
        { id: 'styleId3', name: 'style3' },
        { id: 'styleId4', name: 'style4' },
      ]);

      createComponent();

      component.filterStyles('style4');
      fixture.detectChanges();

      expect(component.filteredStyles as any).toEqual([{ id: 'styleId4', name: 'style4' }]);
      expect(component.searchValue).toEqual('style4');
    });

    [null, undefined, ''].forEach((value) => {
      it(`should not filter styles if filter text is ${value === '' ? 'empty string' : value}`, () => {
        const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(false);

        const stylesArray = [
          { id: 'styleId1', name: 'style1' },
          { id: 'styleId2', name: 'style2' },
          { id: 'styleId3', name: 'style3' },
          { id: 'styleId4', name: 'style4' },
        ];
        stylesFacadeStub.companyStyles$ = of(stylesArray);

        createComponent();

        component.filterStyles(value);
        fixture.detectChanges();

        expect(component.filteredStyles as any).toEqual(stylesArray);
        expect(component.searchValue).toEqual(value);
      });
    });

    it('should reset filter when clear is called', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isIndustrySelectionEnabled$ = of(false);

      stylesFacadeStub.companyStyles$ = of([
        { id: 'styleId1', name: 'style1' },
        { id: 'styleId2', name: 'style2' },
        { id: 'styleId3', name: 'style3' },
        { id: 'styleId4', name: 'style4' },
      ]);

      createComponent();

      component.filterStyles('style4');
      fixture.detectChanges();

      expect(component.filteredStyles as any).toEqual([{ id: 'styleId4', name: 'style4' }]);
      expect(component.searchValue).toEqual('style4');
    });

    it('should call stopPropagation on changeFilter (filter input)', () => {
      const event = { stopPropagation: () => {} } as MouseEvent;
      spyOn(event, 'stopPropagation');

      createComponent();

      component.changeFilter(event);
      fixture.detectChanges();

      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });
});
