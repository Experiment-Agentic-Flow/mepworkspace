import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { CustomCpcEditorComponent } from './cpc';
import { BulkEditFacade } from 'libs/electricaldomain/bulkedit/data-access/src/lib/+state/bulkedit.facade';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';

describe('CustomCpcEditorComponent', () => {
  let component: CustomCpcEditorComponent;
  let fixture: ComponentFixture<CustomCpcEditorComponent>;
  let originalStructuredClone: ((value: unknown) => unknown) | undefined;

  let rowOptionsByCable: Record<string, any>;

  const mockCellInfo = {
    displayValue: 'initial-display',
    setValue: jest.fn(),
    component: {
      closeEditCell: jest.fn(),
      cancelEditData: jest.fn(),
    },
  };

  const mockCableFacade = {
    isSepAndIntChecked: jest.fn(),
    areNoneChecked: jest.fn(),
  };

  const mockBulkEditFacade = {
    rowOptionsSignal: jest.fn(() => rowOptionsByCable),
    getRowOptionsForCable: jest.fn(),
  };

  const createCpc = () => ({
    separateConductor: { isAuto: true, isUsed: true, sizeId: 5 },
    integralConductor: { isUsed: false },
    sheathedConductor: { isUsed: false },
    armouredConductor: { isUsed: false },
    metallicConduit: { isUsed: false },
    metallicTrunking: { isUsed: false },
    earthConductor: { isUsed: false },
  });

  const createCpcOptions = () => ({
    separateConductor: {
      sizeId: {
        availableOptions: [
          { value: 99, displayValue: '10' },
          { value: 5, displayValue: '5' },
        ],
      },
      cpcSizeCalculationResults: {
        actualSize: 10,
      },
    },
  });

  beforeAll(() => {
    originalStructuredClone = (globalThis as any).structuredClone;
    (globalThis as any).structuredClone = (value: unknown) => JSON.parse(JSON.stringify(value));
  });

  afterAll(() => {
    (globalThis as any).structuredClone = originalStructuredClone;
  });

  beforeEach(async () => {
    rowOptionsByCable = {
      'cable-1': {
        options: {
          cpc: createCpcOptions(),
        },
      },
    };

    mockCellInfo.setValue.mockClear();
    mockCellInfo.component.closeEditCell.mockClear();
    mockCellInfo.component.cancelEditData.mockClear();
    mockCableFacade.isSepAndIntChecked.mockReset();
    mockCableFacade.areNoneChecked.mockReset();
    mockBulkEditFacade.getRowOptionsForCable.mockReset();

    await TestBed.configureTestingModule({
      imports: [
        CustomCpcEditorComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: BulkEditFacade, useValue: mockBulkEditFacade },
        { provide: CableFacade, useValue: mockCableFacade },
      ],
    });

    TestBed.overrideComponent(CustomCpcEditorComponent, {
      set: {
        template: '',
      },
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(CustomCpcEditorComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('cellInfoIp', mockCellInfo as any);
    fixture.componentRef.setInput('selectedCableId', 'cable-1');
    fixture.componentRef.setInput('cpcIp', createCpc() as any);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize popup, display value, and a cloned cpc on init', () => {
    const inputCpc = component.cpcIp();

    expect(component.showPopup).toBe(true);
    expect(component.value).toBe('initial-display');
    expect(component.cpc).toEqual(inputCpc);
    expect(component.cpc).not.toBe(inputCpc);
  });

  it('should resolve cpc options through the effect using selected cable id', () => {
    expect(component.cpcOpts).toEqual(createCpcOptions());
  });

  it('should save only changed fields and close the editor when onSave is called', () => {
    component.cpc.separateConductor.sizeId = 99;

    component.onSave();

    expect(component.showPopup).toBe(false);
    expect(mockCellInfo.setValue).toHaveBeenCalledWith({
      separateConductor: { isAuto: true, isUsed: true, sizeId: 99 },
    });
    expect(mockCellInfo.component.closeEditCell).toHaveBeenCalled();
  });

  it('should call setValue with an empty patch when cpc has no changes on save', () => {
    component.onSave();

    expect(mockCellInfo.setValue).toHaveBeenCalledWith({});
  });

  it('should close popup and cancel edit when onCancel is called', () => {
    component.onCancel();

    expect(component.showPopup).toBe(false);
    expect(mockCellInfo.component.cancelEditData).toHaveBeenCalled();
  });

  it('should use existing row options in getCpcOptions when available', () => {
    component.getCpcOptions();

    expect(component.cpcOpts).toEqual(createCpcOptions());
    expect(mockBulkEditFacade.getRowOptionsForCable).not.toHaveBeenCalled();
  });

  it('should request row options in getCpcOptions when options are missing', () => {
    rowOptionsByCable = {};

    component.getCpcOptions();

    expect(mockBulkEditFacade.getRowOptionsForCable).toHaveBeenCalledWith('cable-1');
    expect(component.cpcOpts).toBeUndefined();
  });

  it('should set and return separate-and-integral error state', () => {
    mockCableFacade.isSepAndIntChecked.mockReturnValue(true);

    const result = component.isSepIntError();

    expect(result).toBe(true);
    expect(component.isSepAndIntChecked()).toBe(true);
    expect(mockCableFacade.isSepAndIntChecked).toHaveBeenCalledWith(component.cpc, component.cpcOpts);
  });

  it('should set and return none-checked error state', () => {
    mockCableFacade.areNoneChecked.mockReturnValue(true);

    const result = component.areNoneCheckedError();

    expect(result).toBe(true);
    expect(component.areNoneCheckedVar()).toBe(true);
    expect(mockCableFacade.areNoneChecked).toHaveBeenCalledWith(component.cpc, component.cpcOpts);
  });

  it('should disable save when either validation flag is true', () => {
    component.isSepAndIntChecked.set(false);
    component.areNoneCheckedVar.set(false);
    expect(component.isSaveDisabled()).toBe(false);

    component.isSepAndIntChecked.set(true);
    expect(component.isSaveDisabled()).toBe(true);

    component.isSepAndIntChecked.set(false);
    component.areNoneCheckedVar.set(true);
    expect(component.isSaveDisabled()).toBe(true);
  });

  it('should update separate conductor usage and re-validate', () => {
    mockCableFacade.isSepAndIntChecked.mockReturnValue(false);
    mockCableFacade.areNoneChecked.mockReturnValue(false);

    component.onUpdateIsChecked(false);

    expect(component.cpc?.separateConductor.isUsed).toBe(false);
    expect(mockCableFacade.isSepAndIntChecked).toHaveBeenCalled();
    expect(mockCableFacade.areNoneChecked).toHaveBeenCalled();
  });

  it('should invert auto state in onUpdateIsAuto', () => {
    component.onUpdateIsAuto(true);
    expect(component.cpc?.separateConductor.isAuto).toBe(false);

    component.onUpdateIsAuto(false);
    expect(component.cpc?.separateConductor.isAuto).toBe(true);
  });

  it('should update selected size in onUpdateSizeId', () => {
    component.onUpdateSizeId(99);

    expect(component.cpc?.separateConductor.sizeId).toBe(99);
  });

  it('should return -1 in getDisplayedSize when required inputs are unavailable', () => {
    component.cpc = { ...createCpc(), separateConductor: null as any } as any;
    expect(component.getDisplayedSize()).toBe(-1);
  });

  it('should return auto-calculated size option value when auto mode resolves a match', () => {
    component.cpc = createCpc() as any;
    component.cpc.separateConductor.isAuto = true;
    component.cpcOpts = createCpcOptions() as any;

    expect(component.getDisplayedSize()).toBe(99);
  });

  it('should return selected size id when auto mode has no match', () => {
    component.cpc = createCpc() as any;
    component.cpc.separateConductor.isAuto = true;
    component.cpc.separateConductor.sizeId = 5;
    component.cpcOpts = createCpcOptions() as any;
    component.cpcOpts.separateConductor.cpcSizeCalculationResults.actualSize = 20;

    expect(component.getDisplayedSize()).toBe(5);
  });

  it('should return selected size id when not in auto mode', () => {
    component.cpc = createCpc() as any;
    component.cpc.separateConductor.isAuto = false;
    component.cpc.separateConductor.sizeId = 5;
    component.cpcOpts = createCpcOptions() as any;

    expect(component.getDisplayedSize()).toBe(5);
  });

  it('should update integral conductor and re-validate', () => {
    mockCableFacade.isSepAndIntChecked.mockReturnValue(false);
    mockCableFacade.areNoneChecked.mockReturnValue(false);

    component.updateIntegralCpc(true);

    expect(component.showPopup).toBe(true);
    expect(component.cpc?.integralConductor).toEqual({ isUsed: true });
    expect(mockCableFacade.isSepAndIntChecked).toHaveBeenCalled();
    expect(mockCableFacade.areNoneChecked).toHaveBeenCalled();
  });

  it('should update sheathed, armoured, metallic conduit, metallic trunking, and earth conductors', () => {
    mockCableFacade.isSepAndIntChecked.mockReturnValue(false);
    mockCableFacade.areNoneChecked.mockReturnValue(false);

    component.updateSheathedCpc(true);
    expect(component.cpc?.sheathedConductor.isUsed).toBe(true);

    component.updateArmouredCpc(true);
    expect(component.cpc?.armouredConductor.isUsed).toBe(true);

    component.updateMetallicConduitCpc(true);
    expect(component.cpc?.metallicConduit.isUsed).toBe(true);

    component.updateMetallicTrunkingCpc(true);
    expect(component.cpc?.metallicTrunking.isUsed).toBe(true);

    component.updateEarthCpc(true);
    expect(component.cpc?.earthConductor.isUsed).toBe(true);

    expect(component.showPopup).toBe(true);
    expect(mockCableFacade.isSepAndIntChecked).toHaveBeenCalledTimes(5);
    expect(mockCableFacade.areNoneChecked).toHaveBeenCalledTimes(5);
  });
});