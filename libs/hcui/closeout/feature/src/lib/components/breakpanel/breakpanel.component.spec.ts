import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DevextremeTestDoublesModule } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { BreakpanelComponent } from './breakpanel.component';
import { BreakdownPayloadModel, BreakdownType, CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { NEVER, of } from 'rxjs';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { By } from '@angular/platform-browser';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { MockService } from 'ng-mocks';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('BreakpanelComponent', () => {
  let closeoutFacade: CloseoutFacade;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    closeoutFacade = MockService(CloseoutFacade);
    closeoutFacade.breakdown$ = of({ selectedBreakdown: BreakdownType.System } as BreakdownPayloadModel);
    closeoutFacade.onshowDefineBreakdownDDL = NEVER;
    spyOnAllFunctions(closeoutFacade);

    estimatesApi = MockService(EstimatesApi);
    estimatesApi.selectedEstimate$ = NEVER;

    TestBed.configureTestingModule({
      declarations: [BreakpanelComponent],
      imports: [
        DevextremeTestDoublesModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('estimate with version 1 should set the breakdowntype to an array of drawing', () => {
      estimatesApi.selectedEstimate$ = of({ version: 1 } as Estimate);

      const translocoServiceStub = TestBed.inject(TranslocoService);
      translocoServiceStub.translateObject = jest.fn().mockReturnValue({ drawing: 'Drawing' });

      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;

      expect(component.breakdownType).toEqual([{ value: 'Drawing', text: 'Drawing' }]);
    });

    it('estimate with version 2 should set the breakdowntype to an array of drawing and Work Breakdown', () => {
      estimatesApi.selectedEstimate$ = of({
        version: 2,
        workBreakdownTreeList: [{ name: 'Work Breakdown' }],
      } as HcuiEstimate);

      const translocoServiceStub = TestBed.inject(TranslocoService);
      translocoServiceStub.translateObject = jest
        .fn()
        .mockReturnValue({ drawing: 'Drawing', workBreakdown: 'Work Breakdown' });

      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;

      expect(component.breakdownType).toEqual([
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
      const initSpy = jest.spyOn(component, 'initShowDefineBreakdownDDL').mockImplementation(() => {});

      // Act
      closeoutFacade.breakdown$ = of({ selectedBreakdown: null } as BreakdownPayloadModel);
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
      const initSpy = jest.spyOn(component, 'initShowDefineBreakdownDDL').mockImplementation(() => {});

      // Act
      closeoutFacade.breakdown$ = of({ selectedBreakdown: BreakdownType.Drawing } as BreakdownPayloadModel);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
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
      const initSpy = jest.spyOn(component, 'initShowDefineBreakdownDDL').mockImplementation(() => {});

      // Act
      closeoutFacade.breakdown$ = of({ selectedBreakdown: BreakdownType.System } as BreakdownPayloadModel);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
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
      const initSpy = jest.spyOn(component, 'initShowDefineBreakdownDDL').mockImplementation(() => {});

      // Act
      closeoutFacade.breakdown$ = of({ selectedBreakdown: BreakdownType.WorkBreakdown } as BreakdownPayloadModel);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.enableTrashIcon).toEqual(true);
      expect(component.selectedBreakdownVal).toEqual('Work Breakdown');
    });

    it('closeoutFacade.breakdown$.subscribe should set selectedBreakdownVal to WorkBreakdown2', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.enableDropdown = false;
      component.enableTrashIcon = false;
      const initSpy = jest.spyOn(component, 'initShowDefineBreakdownDDL').mockImplementation(() => {});

      // Act
      closeoutFacade.breakdown$ = of({ selectedBreakdown: BreakdownType.WorkBreakdown2 } as BreakdownPayloadModel);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.enableTrashIcon).toEqual(true);
      expect(component.selectedBreakdownVal).toEqual('WorkBreakdown2');
    });

    it('closeoutFacade.breakdown$.subscribe should set selectedBreakdownVal to WorkBreakdown3', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.enableDropdown = false;
      component.enableTrashIcon = false;
      const initSpy = jest.spyOn(component, 'initShowDefineBreakdownDDL').mockImplementation(() => {});

      // Act
      closeoutFacade.breakdown$ = of({ selectedBreakdown: BreakdownType.WorkBreakdown3 } as BreakdownPayloadModel);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.enableTrashIcon).toEqual(true);
      expect(component.selectedBreakdownVal).toEqual('WorkBreakdown3');
    });

    it('closeoutFacade.breakdown$.subscribe should set selectedBreakdownVal to WorkBreakdown4', () => {
      // Arrange
      const fixture = TestBed.createComponent(BreakpanelComponent);
      const component = fixture.componentInstance;
      component.enableDropdown = false;
      component.enableTrashIcon = false;
      const initSpy = jest.spyOn(component, 'initShowDefineBreakdownDDL').mockImplementation(() => {});

      // Act
      closeoutFacade.breakdown$ = of({ selectedBreakdown: BreakdownType.WorkBreakdown4 } as BreakdownPayloadModel);
      component.ngOnInit();
      fixture.detectChanges();

      // Assert
      expect(initSpy).toHaveBeenCalled();
      expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalled();
      expect(component.enableDropdown).toEqual(true);
      expect(component.enableTrashIcon).toEqual(true);
      expect(component.selectedBreakdownVal).toEqual('WorkBreakdown4');
    });

    it('closeoutFacade.breakdown$.subscribe should not set selectedBreakdownVal, enableDropdown and enableTrashIcon when breakdown is null', () => {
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

      // Act
      closeoutFacade.onshowDefineBreakdownDDL = of(true);
      component.initShowDefineBreakdownDDL();
      fixture.detectChanges();

      // Assert
      expect(component.showDefine).toEqual(true);
    });
  });

  describe('getBreakdownTypes', () => {
    [
      {
        isV2Estimate: false,
        workBreakdownTreeList: [],
        translator: { drawing: 'Drawing' },
        expected: [{ value: 'Drawing', text: 'Drawing' }],
      },
      {
        isV2Estimate: true,
        workBreakdownTreeList: [{ name: 'Work Breakdown' }] as WorkBreakdownTree[],
        translator: { drawing: 'Drawing', workBreakdown: 'Work Breakdown' },
        expected: [
          { value: 'Drawing', text: 'Drawing' },
          { value: 'Work Breakdown', text: 'Work Breakdown' },
        ],
      },
      {
        isV2Estimate: true,
        workBreakdownTreeList: [{ name: 'Work Breakdown' }] as WorkBreakdownTree[],
        translator: { drawing: 'Drawing', workBreakdown: 'Work Breakdown' },
        expected: [
          { value: 'Drawing', text: 'Drawing' },
          { value: 'Work Breakdown', text: 'Work Breakdown' },
        ],
      },
      {
        isV2Estimate: true,
        workBreakdownTreeList: [
          { name: 'WorkBreakdown2' },
          { name: 'WorkBreakdown3' },
          { name: 'WorkBreakdown4' },
        ] as WorkBreakdownTree[],
        translator: {
          drawing: 'Drawing',
          workBreakdown2: 'workBreakdown2',
          workBreakdown3: 'workBreakdown3',
          workBreakdown4: 'workBreakdown4',
        },
        expected: [
          { value: 'Drawing', text: 'Drawing' },
          { value: 'WorkBreakdown2', text: 'workBreakdown2' },
          { value: 'WorkBreakdown3', text: 'workBreakdown3' },
          { value: 'WorkBreakdown4', text: 'workBreakdown4' },
        ],
      },
    ].forEach((testCase) => {
      it('should return an array of localized Breakdown types based on isV2Estimate ', () => {
        const fixture = TestBed.createComponent(BreakpanelComponent);
        const component = fixture.componentInstance;

        component.translator = testCase.translator;
        const returnedLocalizedTypes = component.getBreakdownTypes(
          testCase.isV2Estimate,
          testCase.workBreakdownTreeList
        );

        expect(returnedLocalizedTypes).toEqual(testCase.expected);
      });
    });
  });

  it('ngOnDestroy()', () => {
    // Arrange
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    // Act
    component.ngOnDestroy();
    fixture.detectChanges();

    // Assert
    expect(closeoutFacade.BreakdownDefineDDLShow).toHaveBeenCalledWith(false);
    expect(component.alive).toBeFalsy();
  });

  it('should update component and emit with onValueChanged', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    component.breakdownTypeSelected = '-1';
    component.selectedBreakdownVal = '-1';
    jest.spyOn(component.showBreakdownType, 'emit');
    component.onValueChanged({ value: '32' });
    expect(component.breakdownTypeSelected).toEqual('32');
    expect(component.selectedBreakdownVal).toEqual('32');
    expect(component.showBreakdownType.emit).toHaveBeenCalledWith('32');
  });

  it('should emit on removeBreakdown call', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

    jest.spyOn(component.hideBreakdownType, 'emit');
    component.removeBreakdown();
    expect(component.hideBreakdownType.emit).toHaveBeenCalled();
  });

  it('should call closeoutFacade with addBreakdownClicked call', () => {
    const fixture = TestBed.createComponent(BreakpanelComponent);
    const component = fixture.componentInstance;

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
