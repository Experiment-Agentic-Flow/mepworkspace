import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Acidity, CableEuroClassification, CableEuroClassificationOptions, CableFacade, FlamingDroplets, SmokeProduction } from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { CableEuroClassUi } from './cable-euro-class.ui';

describe('CableEuroClassUi', () => {
  let component: CableEuroClassUi;
  let fixture: ComponentFixture<CableEuroClassUi>;
  let euroClass : CableEuroClassification = { 
    euroClass: 1,
    smokeProduction: SmokeProduction.Undefined,
    acidity: Acidity.Undefined,
    flamingDroplets: FlamingDroplets.Undefined 
  };
  let euroClassOpts : CableEuroClassificationOptions  = {
    euroClass: {
      availableOptions: [
        { value: 1, displayValue: 'Aca', available: true, notAvailableReason: '' },
        { value: 2, displayValue: 'B1ca', available: true, notAvailableReason: '' }
      ],
      available: true,
      notAvailableReason: ''
    },
    smokeProduction: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    acidity: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    },
    flamingDroplets: {
      availableOptions: [],
      available: false,
      notAvailableReason: ''
    }
  } as any;
  let cableFacade: Partial<CableFacade> = {
    cableEuroClass$: of(euroClass),
    fetchedEuroClassificationOptions$: of(euroClassOpts),
    inputEnabledSignal: signal(true),
    projectIdSignal: signal<string | undefined>('proj1'),
    cableIdSignal: signal<string | undefined>('cable1'),
    euroClassChanged: jest.fn(),
    euroClassificationSignal: signal<number | undefined>(undefined),
  }
  let aptrinsicService : jest.Mocked<AptrinsicService>;

  beforeEach(async () => {
    
    aptrinsicService = {
        aptrinsicTrack: jest.fn()
    } as unknown as jest.Mocked<AptrinsicService>;
        
    await TestBed.configureTestingModule({
      imports: [CableEuroClassUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableEuroClassUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onUpdateEuroClass', () => {

    // jest.spyOn(component, 'updateCableTypeOptionMap').mockImplementation(() => {});
    // component.euroClassOptionMap = {
    //   get: jest.fn((key) => key === 1 ? { value: 1, displayValue: 'Aca' } : key === 2 ? { value: 2, displayValue: 'B1ca' } : undefined),
    //   set: jest.fn(),
    //   clear: jest.fn(),
    //   // ...other Map methods if needed
    // } as any;

    it('should do nothing if options is falsy', () => {
      const spyUpdate = jest.spyOn<any, any>(component as any, 'updateCableTypeOptionMap');
      component.onUpdateEuroClass({ value: 2 } as any, euroClass, undefined as any);
      expect(spyUpdate).not.toHaveBeenCalled();
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.euroClassChanged).not.toHaveBeenCalled();
    });

    it('should call updateCableTypeOptionMap and euroClassChanged, but not aptrinsicTrack if userSelectedOption or currentStateOption is missing', () => {
      // Patch euroClassOptionMap to not contain the event value
      const spyUpdate = jest.spyOn<any, any>(component as any, 'updateCableTypeOptionMap');
      (component as any).euroClassOptionMap.clear();
      component.currentStateEuroClassSignal = signal<number | undefined>(1);
      component.onUpdateEuroClass({ value: 999 } as any, euroClass, euroClassOpts);
      expect(spyUpdate).toHaveBeenCalledWith(euroClassOpts);
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.euroClassChanged).toHaveBeenCalled();
    });

    it('should call aptrinsicTrack, euroClassChanged, updateCableTypeOptionMap, and update signal when value changes', () => {
      // Fill euroClassOptionMap with both options
      (component as any).euroClassOptionMap.set(1, { value: 1, displayValue: 'Aca' } as any);
      (component as any).euroClassOptionMap.set(2, { value: 2, displayValue: 'B1ca' } as any);
      component.currentStateEuroClassSignal = signal<number | undefined>(1);

      const spyUpdate = jest.spyOn<any, any>(component as any, 'updateCableTypeOptionMap');
      const event = { value: 2 } as any;

      component.onUpdateEuroClass(event, euroClass, euroClassOpts);

      expect(spyUpdate).toHaveBeenCalledWith(euroClassOpts);
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith('EuroClassSelected', {
        projectId: 'proj1',
        cableId: 'cable1',
        newEuroClassType: 'B1ca',
        oldEuroClassType: 'Aca'
      });
      expect(cableFacade.euroClassChanged).toHaveBeenCalledWith(expect.objectContaining({ euroClass: 2 }), true);
      expect(component.currentStateEuroClassSignal()).toBe(2);
    });

    it('should not call aptrinsicTrack if value is unchanged', () => {
      // Fill euroClassOptionMap with both options
      (component as any).euroClassOptionMap.set(1, { value: 1, displayValue: 'Aca' } as any);
      (component as any).euroClassOptionMap.set(2, { value: 2, displayValue: 'B1ca' } as any);
      component.currentStateEuroClassSignal = signal<number | undefined>(1);

      const spyUpdate = jest.spyOn<any, any>(component as any, 'updateCableTypeOptionMap');
      const event = { value: 1 } as any;

      component.onUpdateEuroClass(event, euroClass, euroClassOpts);

      expect(spyUpdate).toHaveBeenCalledWith(euroClassOpts);
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.euroClassChanged).toHaveBeenCalledWith(expect.objectContaining({ euroClass: 1 }), true);
      expect(component.currentStateEuroClassSignal()).toBe(1);
    });
  })
});
