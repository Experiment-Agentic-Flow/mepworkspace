import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LineStyleViewerComponent, PointStyleViewerComponent } from '@hcworkspace/shared/canvas-framework/feature';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { NgSelectModule } from '@ng-select/ng-select';
import { DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { StyleSelectorComponent } from './style-selector.component';

describe('StyleSelectorComponent', () => {
  let component: StyleSelectorComponent;
  let fixture: ComponentFixture<StyleSelectorComponent>;
  let stylesFacade: StylesFacade;
  let router: Router;

  beforeEach(async () => {
    stylesFacade = MockService(StylesFacade, {
      jobStyles$: of([]),
    });

    router = {
      navigate: (() => {}) as any,
    } as Router;

    await TestBed.configureTestingModule({
      imports: [
        MockModule(DxTooltipModule),
        MockModule(NgSelectModule),
        MockComponent(LineStyleViewerComponent),
        MockComponent(PointStyleViewerComponent),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        StyleSelectorComponent,
      ],
      providers: [
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: Router, useValue: router },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  afterEach(() => jest.restoreAllMocks());

  function createComponent() {
    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('selectedStyleId', 'test-style-id');
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('setupStyles() should set job styles', () => {
    const JOB_STYLES_MOCK = <any>[{ id: '1', jobId: 'job-id-1', name: 'job-style-1' }];
    stylesFacade.jobStyles$ = of(JOB_STYLES_MOCK);

    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('selectedStyleId', 'selected-style-id');
    fixture.detectChanges();

    expect(component.filteredStyles()).toEqual(JOB_STYLES_MOCK);
  });

  it('should call onManageStyleClicked', () => {
    const routerSpy = jest.spyOn(router, 'navigate');

    createComponent();
    component.onManageStyleClicked();
    fixture.detectChanges();

    expect(routerSpy).toHaveBeenCalledWith(['/settings'], {
      state: { tabName: 'stylesList' },
    });
  });

  it('openStyleSelector() should open styleComponent', () => {
    const JOB_STYLES_MOCK = <any>[{ id: '1', name: 'company-style-1' }];
    stylesFacade.jobStyles$ = of(JOB_STYLES_MOCK);

    createComponent();
    const styleSpy = jest.spyOn(component.styleComponent, 'open');
    component.openStyleSelector();
    fixture.detectChanges();

    expect(styleSpy).toHaveBeenCalledTimes(1);
  });

  it('onStyleClosed() should blur styleComponent', () => {
    createComponent();
    expect(component.styleComponent).toBeTruthy();
    const styleSpy = jest.spyOn(component.styleComponent, 'blur');
    component.onStyleClosed();
    fixture.detectChanges();

    expect(styleSpy).toHaveBeenCalledTimes(1);
  });

  describe('style filtering', () => {
    it('should filter styles based on filter text and return filtered list', () => {
      stylesFacade.jobStyles$ = of([
        { id: 'styleId1', name: 'style1' },
        { id: 'styleId2', name: 'style2' },
        { id: 'styleId3', name: 'style3' },
        { id: 'styleId4', name: 'style4' },
      ] as Style[]);

      createComponent();

      component.searchValue.set('style4');
      fixture.detectChanges();

      expect(component.filteredStyles()).toEqual([{ id: 'styleId4', name: 'style4' }]);
    });

    [null, undefined, ''].forEach((value) => {
      it(`should not filter styles if filter text is ${value === '' ? 'empty string' : value}`, () => {
        const stylesArray = [
          { id: 'styleId1', name: 'style1' },
          { id: 'styleId2', name: 'style2' },
          { id: 'styleId3', name: 'style3' },
          { id: 'styleId4', name: 'style4' },
        ] as Style[];
        stylesFacade.jobStyles$ = of(stylesArray);

        createComponent();

        component.searchValue.set(value);
        fixture.detectChanges();

        expect(component.filteredStyles()).toEqual(stylesArray);
      });
    });

    it('should reset filter when clear is called', () => {
      stylesFacade.jobStyles$ = of([
        { id: 'styleId1', name: 'style1' },
        { id: 'styleId2', name: 'style2' },
        { id: 'styleId3', name: 'style3' },
        { id: 'styleId4', name: 'style4' },
      ] as Style[]);

      createComponent();

      component.searchValue.set('style4');
      fixture.detectChanges();

      expect(component.filteredStyles()).toEqual([{ id: 'styleId4', name: 'style4' }]);
    });
  });

  describe('clearStyleSearch', () => {
    it('should clear searchValue and filterStyles', () => {
      createComponent();
      component.searchValue.set('test');
      component.clearStyleSearch();

      expect(component.searchValue()).toBe('');
    });
  });
});
