import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  Acidity,
  CableEuroClassification,
  CableEuroClassificationOptions,
  CableFacade,
  FlamingDroplets,
  SmokeProduction,
} from '@hcworkspace/electricaldomain/cable/data-access';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { CableEuroClassUi } from './cable-euro-class.ui';
import { EVENT_ED_COMPONENT_CHANGE_CABLE } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';

describe('CableEuroClassUi', () => {
  let component: CableEuroClassUi;
  let fixture: ComponentFixture<CableEuroClassUi>;
  let euroClass: CableEuroClassification = {
    euroClass: 1,
    smokeProduction: SmokeProduction.Undefined,
    acidity: Acidity.Undefined,
    flamingDroplets: FlamingDroplets.Undefined,
  };
  let euroClassOpts: CableEuroClassificationOptions = {
    euroClass: {
      availableOptions: [
        { value: 1, displayValue: 'Aca', available: true, notAvailableReason: '' },
        { value: 2, displayValue: 'B1ca', available: true, notAvailableReason: '' },
      ],
      available: true,
      notAvailableReason: '',
    },
    smokeProduction: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
    acidity: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
    flamingDroplets: {
      availableOptions: [],
      available: false,
      notAvailableReason: '',
    },
  } as any;
  let cableFacade: Partial<CableFacade> = {
    cableEuroClass$: of(euroClass),
    fetchedEuroClassificationOptions$: of(euroClassOpts),
    inputEnabledSignal: signal(true),
    projectIdSignal: signal<string | undefined>('proj1'),
    cableIdSignal: signal<string | undefined>('cable1'),
    euroClassChanged: jest.fn(),
    euroClassificationSignal: signal<number | undefined>(1),
  };
  let aptrinsicService: jest.Mocked<AptrinsicService>;

  beforeEach(async () => {
    aptrinsicService = {
      aptrinsicTrack: jest.fn(),
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [
        CableEuroClassUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection(),
      ],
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
    it('should do nothing if options is falsy', () => {
      // Act
      component.onUpdateEuroClass({ value: 2 } as any, euroClass, undefined as any);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.euroClassChanged).not.toHaveBeenCalled();
    });

    it('should call aptrinsicTrack, euroClassChanged, updateCableTypeOptionMap, and update signal when value changes', () => {
      // Arrange
      const event = { value: 2 } as any;

      // Act
      component.onUpdateEuroClass(event, euroClass, euroClassOpts);
      // Assert
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith(EVENT_ED_COMPONENT_CHANGE_CABLE, {
        ComponentId: 'cable1',
        NewEuroClassType: 'B1ca',
        OldEuroClassType: 'Aca',
      });
      expect(cableFacade.euroClassChanged).toHaveBeenCalledWith(expect.objectContaining({ euroClass: 2 }), true);
      expect(component.currentStateEuroClassSignal()).toBe(2);
    });

    it('should not call aptrinsicTrack if value is unchanged', () => {
      // Arrange
      const event = { value: 1 } as any;

      // Act
      component.onUpdateEuroClass(event, euroClass, euroClassOpts);

      expect(cableFacade.euroClassChanged).not.toHaveBeenCalled();
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();

      // Assert
      expect(component.currentStateEuroClassSignal()).toBe(1);
    });

    it('should not send Gainsight event when there is no current state', () => {
      // Arrange
      const event = { value: 1 } as any;
      jest.spyOn(component, 'currentStateEuroClassSignal').mockReturnValue(undefined);

      // Act
      component.onUpdateEuroClass(event, euroClass, euroClassOpts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(cableFacade.euroClassChanged).not.toHaveBeenCalled();
    });
  });
});
