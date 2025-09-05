import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StyleSelectorComponent } from './style-selector.component';

describe('StyleSelectorComponent', () => {
  let component: StyleSelectorComponent;
  let fixture: ComponentFixture<StyleSelectorComponent>;
  let stylesFacade: StylesFacade;
  let router: Router;

  beforeEach(async () => {
    stylesFacade = MockService(StylesFacade, {
      companyStyles$: EMPTY,
      jobStyles$: EMPTY,
    });

    router = {
      navigate: (() => {}) as any,
    } as Router;

    await TestBed.configureTestingModule({
      imports: [
        NgSelectModule,
        FormsModule,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [StyleSelectorComponent, MockComponent(DxTooltipComponent), MockDirective(DxTemplateDirective)],
      providers: [
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();
  });

  afterEach(() => jest.restoreAllMocks());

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
      const JOB_STYLES_MOCK = <any>[{ id: '1', name: 'company-style-1' }];
      stylesFacade.jobStyles$ = of(JOB_STYLES_MOCK);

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

  it('setupStyles() should set job styles', () => {
    const JOB_STYLES_MOCK = <any>[{ id: '1', jobId: 'job-id-1', name: 'job-style-1' }];
    stylesFacade.jobStyles$ = of(JOB_STYLES_MOCK);

    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.filteredStyles).toEqual(JOB_STYLES_MOCK);
  });

  describe('onStyleSelectionChanged', () => {
    it('should emit styleSelectionChanged event', () => {
      createComponent();
      jest.spyOn(component.styleSelectionChanged, 'emit');
      component.onStyleSelectionChanged(<any>{ id: 'style1' });
      expect(component.styleSelectionChanged.emit).toHaveBeenCalledWith('style1');
    });

    it('should lose focus from the input when style selected', () => {
      createComponent();

      component.searchField = { nativeElement: { blur: jest.fn() } };
      component.onStyleSelectionChanged({ id: 'style-id' } as Style);

      expect(component.searchField.nativeElement.blur).toHaveBeenCalled();
    });

    it('should NOT emit styleSelectionChanged event and NOT lose focus from input when event is not instance of style', () => {
      createComponent();

      jest.spyOn(component.styleSelectionChanged, 'emit');
      component.searchField = { nativeElement: { blur: jest.fn() } };
      component.onStyleSelectionChanged({} as any);

      expect(component.styleSelectionChanged.emit).not.toHaveBeenCalled();
      expect(component.searchField.nativeElement.blur).not.toHaveBeenCalled();
    });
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

      component.filterStyles('style4');
      fixture.detectChanges();

      expect(component.filteredStyles as any).toEqual([{ id: 'styleId4', name: 'style4' }]);
      expect(component.searchValue).toEqual('style4');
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

        component.filterStyles(value);
        fixture.detectChanges();

        expect(component.filteredStyles as any).toEqual(stylesArray);
        expect(component.searchValue).toEqual(value);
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

      component.filterStyles('style4');
      fixture.detectChanges();

      expect(component.filteredStyles as any).toEqual([{ id: 'styleId4', name: 'style4' }]);
      expect(component.searchValue).toEqual('style4');
    });

    it('should call stopPropagation on changeFilter (filter input)', () => {
      const event = { stopPropagation: () => {} } as MouseEvent;
      jest.spyOn(event, 'stopPropagation');

      createComponent();

      component.changeFilter(event);
      fixture.detectChanges();

      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('clearStyleSearch', () => {
    it('should clear searchValue and filterStyles', () => {
      createComponent();
      component.searchValue = 'test';
      jest.spyOn(component, 'filterStyles').mockImplementation();
      component.clearStyleSearch();

      expect(component.searchValue).toEqual('');
      expect(component.filterStyles).toHaveBeenCalledWith('');
    });
  });
});
