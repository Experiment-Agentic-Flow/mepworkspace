import { SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of } from 'rxjs';

import { StyleSelectorComponent } from './style-selector.component';

describe('StyleSelectorComponent', () => {
  let component: StyleSelectorComponent;
  let fixture: ComponentFixture<StyleSelectorComponent>;
  const stylesFacadeStub = {
    companyStyles$: of(),
    jobStyles$: of(),
  };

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
