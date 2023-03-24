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

import { StyleSelectorComponent } from './style-selector.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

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
      imports: [NgSelectModule, FormsModule, RouterTestingModule, TranslocoTestingModule],
      declarations: [StyleSelectorComponent],
      providers: [
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: Router, useFactory: () => router },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnChanges()', () => {
    it('should set _selectedStyle for the input selectedStyle', () => {
      component._selectedStyleId = null;
      component.ngOnChanges({ selectedStyle: new SimpleChange(null, 'test-style-Id', true) });

      expect(component._selectedStyleId).toEqual('test-style-Id');
    });

    it('should set _selectedStyle for the input selectedStyle is empty', () => {
      component._selectedStyleId = null;
      component.selectedStyle = null;
      component.ngOnChanges({ selectedStyle: new SimpleChange(null, null, true) });

      expect(component._selectedStyleId).toEqual('default');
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

    let result = [];
    component.styles$.subscribe((styles) => (result = styles));

    expect(result).toEqual(COMPANY_STYLES_MOCK);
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

    let result = [];
    component.styles$.subscribe((styles) => (result = styles));

    expect(result).toEqual(JOB_STYLES_MOCK);
  });

  it('onStyleSelectionChanged should emit styleSelectionChanged event', () => {
    spyOn(component.styleSelectionChanged, 'emit');
    component.onStyleSelectionChanged(<any>{ id: 'style1' });
    expect(component.styleSelectionChanged.emit).toHaveBeenCalledWith('style1');
  });

  it('should call onManageStyleClicked', () => {
    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');

    component.onManageStyleClicked();
    fixture.detectChanges();

    expect(routerSpy).toHaveBeenCalledWith(['/settings'], {
      state: { tabName: 'stylesList', isJobStyleLevelVisible: true },
    });
  });

  it('openStyleSelector() should open styleComponent', () => {
    const styleSpy = spyOn(component.styleComponent, 'open');
    component.openStyleSelector();
    fixture.detectChanges();

    expect(styleSpy).toHaveBeenCalledTimes(1);
  });

  it('onStyleClosed() should blur styleComponent', () => {
    const styleSpy = spyOn(component.styleComponent, 'blur');
    component.onStyleClosed();
    fixture.detectChanges();

    expect(styleSpy).toHaveBeenCalledTimes(1);
  });
});
