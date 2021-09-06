import { using } from 'jasmine-test-cases';
import { TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { BreakpanelComponent } from './breakpanel.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { TranslocoTestingModule, TRANSLOCO_CONFIG, TranslocoService } from '@ngneat/transloco';
import { CloseoutStateService } from '../../application-services/closeout-state.service';
import { By } from '@angular/platform-browser';

describe('BreakpanelComponent', () => {

  const closeoutFacade = <any>{
    breakdown$: of({ selectedBreakdown: 0 }), // Defaults to System
    onshowDefineBreakdownDDL: of(),
    BreakdownDefineDDLShow: function () {},
  };

  const closeoutStateService: CloseoutStateService = <any>{
    get hideSystems$() {
      return of(false);
    },
    get selectedEstimate$() {
      return of(<any>{});
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BreakpanelComponent],
      imports: [DevextremeTestDoublesModule, TranslocoTestingModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: CloseoutStateService, useFactory: () => closeoutStateService },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('estimate with version 1 should set the breakdowntype to an array of system and drawing', () => {
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'hideSystems$').and.returnValue(of(false));
      spyOnProperty(closeoutStateService, 'selectedEstimate$').and.returnValue(of({ version: 1 }));

      const translocoServiceStub = TestBed.inject(TranslocoService);
      translocoServiceStub.translateObject = () => <any>{ system: 'System', drawing: 'Drawing' };

      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;

      expect(component.breakdownType).toEqual([
        { value: 'System', text: 'System' },
        { value: 'Drawing', text: 'Drawing' }
      ]);
    });

    it('estimate with version 2 should set the breakdowntype to an array of system, drawing and Work Breakdown', () => {
      const closeoutStateService: CloseoutStateService = TestBed.inject(CloseoutStateService);
      spyOnProperty(closeoutStateService, 'hideSystems$').and.returnValue(of(false));
      spyOnProperty(closeoutStateService, 'selectedEstimate$').and.returnValue(of({ version: 2 }));

      const translocoServiceStub = TestBed.inject(TranslocoService);
      translocoServiceStub.translateObject = () =>
        <any>{ system: 'System', drawing: 'Drawing', workBreakdown: 'Work Breakdown' };

      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;

      expect(component.breakdownType).toEqual([
        { value: 'System', text: 'System' },
        { value: 'Drawing', text: 'Drawing' },
        { value: 'Work Breakdown', text: 'Work Breakdown' },
      ]);
    });
  });

  describe('ngOnInit()', () => {
    it('closeoutFacade.breakdown$.subscribe should NOT set selectedBreakdownVal', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.enableTrashIcon = false;
      const initSpy = spyOn(component, 'initShowDefineBreakdownDDL').and.callFake(() => {});
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);

      // Act
      closeoutFacadeStub.breakdown$ = of(<any>{ selectedBreakdown: null });
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.selectedBreakdownVal).toBeFalsy();
    });

    it('closeoutFacade.breakdown$.subscribe should set selectedBreakdownVal to Drawing', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.enableDropdown = false;
      component.enableTrashIcon = false;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const breakSpy = spyOn(closeoutFacadeStub, 'BreakdownDefineDDLShow');
      const initSpy = spyOn(component, 'initShowDefineBreakdownDDL').and.callFake(() => {});

      // Act
      closeoutFacadeStub.breakdown$ = of(<any>{ selectedBreakdown: 1 });
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(breakSpy).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.enableTrashIcon).toEqual(true);
      expect(component.selectedBreakdownVal).toEqual('Drawing');
    });

    it('closeoutFacade.breakdown$.subscribe should set selectedBreakdownVal to System', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.enableDropdown = false;
      component.enableTrashIcon = false;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const breakSpy = spyOn(closeoutFacadeStub, 'BreakdownDefineDDLShow');
      const initSpy = spyOn(component, 'initShowDefineBreakdownDDL').and.callFake(() => {});

      // Act
      closeoutFacadeStub.breakdown$ = of(<any>{ selectedBreakdown: 0 });
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(breakSpy).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.enableTrashIcon).toEqual(true);
      expect(component.selectedBreakdownVal).toEqual('System');
    });

    it('closeoutFacade.breakdown$.subscribe should set selectedBreakdownVal to Work Breakdown', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.enableDropdown = false;
      component.enableTrashIcon = false;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
      const breakSpy = spyOn(closeoutFacadeStub, 'BreakdownDefineDDLShow');
      const initSpy = spyOn(component, 'initShowDefineBreakdownDDL').and.callFake(() => {});

      // Act
      closeoutFacadeStub.breakdown$ = of(<any>{ selectedBreakdown: 2 });
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(breakSpy).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.enableTrashIcon).toEqual(true);
      expect(component.selectedBreakdownVal).toEqual('Work Breakdown');
    });

    it('closeoutFacade.breakdown$.subscribe should not set selectedBreakdownVal, enableDropdown and enableTrashIcon when breakdown is null', () => {
      const closeoutFacade: CloseoutFacade = TestBed.inject(CloseoutFacade);
      closeoutFacade.breakdown$ = of(null);

      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      expect(component.enableDropdown).toEqual(undefined);
      expect(component.enableTrashIcon).toEqual(undefined);
      expect(component.selectedBreakdownVal).toEqual(undefined);
    });
  });

  describe('initShowDefineBreakdownDDL()', () => {
    it('closeoutFacade.onshowDefineBreakdownDDL.subscribe should set showDefine', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.showDefine = false;
      const closeoutFacadeStub = TestBed.inject(CloseoutFacade);

      // Act
      closeoutFacadeStub.onshowDefineBreakdownDDL = of(true);
      component.initShowDefineBreakdownDDL();
      fixture.detectChanges();

      // Assert
      expect(component.showDefine).toEqual(true);
    });
  });

  describe('getBreakdownTypes', () => {
    using
      .cases(
        [
          false,
          false,
          { drawing: 'drawtestVal1', system: 'Systemval3' },
          [
            { value: 'System', text: 'Systemval3' },
            { value: 'Drawing', text: 'drawtestVal1' },
          ],
        ],
        [true, false, { drawing: 'drawtestVal1' }, [{ value: 'Drawing', text: 'drawtestVal1' }]],
        [
          true,
          true,
          { drawing: 'drawtestVal1', workBreakdown: 'wbs' },
          [
            { value: 'Drawing', text: 'drawtestVal1' },
            { value: 'Work Breakdown', text: 'wbs' },
          ],
        ],
        [
          false,
          true,
          { drawing: 'drawtestVal1', system: 'Systemval3', workBreakdown: 'wbs' },
          [
            { value: 'System', text: 'Systemval3' },
            { value: 'Drawing', text: 'drawtestVal1' },
            { value: 'Work Breakdown', text: 'wbs' },
          ],
        ],
        [
          false,
          false,
          { drawing: 'drawtestVal1', system: 'Systemval3' },
          [
            { value: 'System', text: 'Systemval3' },
            { value: 'Drawing', text: 'drawtestVal1' },
          ],
        ]
      )
      .it(
        'should return an array of localized Breakdown types based on hideSystems, isV2Estimate ',
        (hideSystems, isV2Estimate, translator, expected) => {
          const fixture = TestBed.createComponent(BreakpanelComponent);
          const component = fixture.componentInstance;

          component.translator = translator;
          const returnedLocalizedTypes = component.getBreakdownTypes(hideSystems, isV2Estimate);

          expect(returnedLocalizedTypes).toEqual(expected);
        }
      );
  });

  it('ngOnDestroy()', () => {
    // Arrange
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const breakSpy = spyOn(closeoutFacadeStub, 'BreakdownDefineDDLShow');

    // Act
    component.ngOnDestroy();
    fixture.detectChanges();

    // Assert
    expect(breakSpy).toHaveBeenCalledWith(false);
    expect(component.alive).toBeFalsy();
  });

  it('should update component and emit with onValueChanged', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    component.breakdownTypeSelected = '-1';
    component.selectedBreakdownVal = '-1';
    spyOn(component.showBreakdownType, 'emit');
    component.onValueChanged({ value: '32' });
    expect(component.breakdownTypeSelected).toEqual('32');
    expect(component.selectedBreakdownVal).toEqual('32');
    expect(component.showBreakdownType.emit).toHaveBeenCalledWith('32');
  });

  it('should emit on removeBreakdown call', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    spyOn(component.hideBreakdownType, 'emit');
    component.removeBreakdown();
    expect(component.hideBreakdownType.emit).toHaveBeenCalled();
  });

  it('should call closeoutFacade with addBreakdownClicked call', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    spyOn(closeoutFacade, 'BreakdownDefineDDLShow');
    component.addBreakdownClicked();
    expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
  });

  it('should display the trash icon', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;
    component.showDefine = true;

    fixture.detectChanges();

    const trash = fixture.debugElement.query(By.css('.trash-holder')).nativeElement;
    expect(trash).toBeDefined();
  });
});
