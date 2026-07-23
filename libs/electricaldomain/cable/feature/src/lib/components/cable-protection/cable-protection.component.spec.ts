import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import {
  CircuitProtectionDeviceType,
  DeviceCombinationEntity,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigation-service';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { BehaviorSubject, Subscription } from 'rxjs';
import { CableProtectionComponent } from './cable-protection.component';

describe('CableProtectionComponent', () => {
  let component: CableProtectionComponent;
  let fixture: ComponentFixture<CableProtectionComponent>;
  let protectivedeviceFacadeStub: Partial<ProtectivedeviceFacade>;
  let navigationService: ProtectivedeviceSelectorNavigationService;
  let saveService: ProtectivedeviceSaveService;

  let deviceCombinationEntity: DeviceCombinationEntity | undefined;
  let deviceCombinationEntitySubject: BehaviorSubject<DeviceCombinationEntity | undefined>;

  // Shared test constants
  const projectId = 'projectId';
  const ownerId = 'ownerId';
  const locationId = 'locationId';
  const cableId = 'cableId';

  beforeEach(async () => {
    deviceCombinationEntity = undefined;
    deviceCombinationEntitySubject = new BehaviorSubject<DeviceCombinationEntity | undefined>(deviceCombinationEntity);

    protectivedeviceFacadeStub = {
      handleNavigationAction: jest.fn(),
      getCombinationOptionsForConductor: jest.fn(),
      addDevice: jest.fn(),
      removeDevice: jest.fn(),
      updateIsExemptFromEarthFaultSelectivityChecks: jest.fn(),
      applyCombinationChanges: jest.fn(),
      deviceCombinationEntity$: deviceCombinationEntitySubject.asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [
        CableProtectionComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore(),
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableProtectionComponent);
    component = fixture.componentInstance;

    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    navigationService.showPdc = jest.fn();

    saveService = TestBed.inject(ProtectivedeviceSaveService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.subscriptions.length).toBe(2);
  });

  describe('ngOnInit', () => {
    it('should ngOnInit -> handleNavigationAction', () => {
      component.projectId = projectId;
      component.cableId = cableId;
      component.ownerId = ownerId;
      component.locationId = locationId;

      component.ngOnInit();

      expect(protectivedeviceFacadeStub.handleNavigationAction).toHaveBeenCalledWith(projectId, ownerId, locationId);
    });

    it('should ngOnInit -> getCombinationOptionsForConductor', () => {
      component.projectId = projectId;
      component.cableId = cableId;
      component.ownerId = undefined;
      component.locationId = undefined;

      component.ngOnInit();

      expect(protectivedeviceFacadeStub.getCombinationOptionsForConductor).toHaveBeenCalledWith(projectId, cableId);
    });

    it('should ngOnInit -> deviceCombinationEntity$', () => {
      deviceCombinationEntity = {
        options: {
          conductor: {
            ownerId: ownerId,
            locationId: locationId,
            isConnectedUpstream: true,
          },
        },
      } as DeviceCombinationEntity;
      deviceCombinationEntitySubject.next(deviceCombinationEntity);

      component.ngOnInit();

      expect(component.ownerId).toBe(ownerId);
      expect(component.locationId).toBe(locationId);
      expect(component.isConnectedUpstream).toBe(true);
    });

    it('should ngOnInit -> saveService', () => {
      component.saveCableProtection = jest.fn();

      saveService.saveProtectionEvent.next();
      expect(component.saveCableProtection).toHaveBeenCalled();
    });
  });

  it('should unsubscribe from subscription on ngOnDestroy', () => {
    const subscription0 = new Subscription();
    component.subscriptions.push(subscription0);
    subscription0.unsubscribe = jest.fn();

    const subscription1 = new Subscription();
    component.subscriptions.push(subscription1);
    subscription1.unsubscribe = jest.fn();

    component.ngOnDestroy();

    expect(subscription0.unsubscribe).toHaveBeenCalled();
    expect(subscription1.unsubscribe).toHaveBeenCalled();
  });

  describe('showPdc', () => {
    it('should showPdc -> calling navigationService.showPdc', () => {
      component.ownerId = 'ownerId';
      component.locationId = 'locationId';
      component.isConnectedUpstream = true;

      component.showPdc(undefined);

      expect(navigationService.showPdc).toHaveBeenCalledWith(undefined);
    });

    it('should showPdc -> NOT calling navigationService.showPdc because of false isConnectedUpstream', () => {
      component.ownerId = 'ownerId';
      component.locationId = 'locationId';
      component.isConnectedUpstream = false;

      component.showPdc(undefined);

      expect(navigationService.showPdc).not.toHaveBeenCalledWith(undefined);
    });

    it('should showPdc -> NOT calling navigationService.showPdc because of undefined value', () => {
      const ownerId = undefined;
      component.ownerId = ownerId;

      const showPdc = component.showPdc(undefined);

      expect(showPdc).toBe(false);
      expect(navigationService.showPdc).not.toHaveBeenCalledWith(undefined);
    });
  });

  it('should onAddDevice', () => {
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.onAddDevice(deviceType);
    expect(protectivedeviceFacadeStub.addDevice).toHaveBeenCalledWith(projectId, ownerId, locationId, deviceType);
  });

  it('should onRemoveDevice', () => {
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.onRemoveDevice(deviceType);

    expect(protectivedeviceFacadeStub.removeDevice).toHaveBeenCalledWith(projectId, ownerId, locationId, deviceType);
  });

  it('onUpdateIsExemptFromEarthFaultSelectivityChecks should call protectivedeviceFacade.updateIsExemptFromEarthFaultSelectivityChecks with correct arguments', () => {
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    const event = { isExempt: true, deviceType: deviceType };
    component.onUpdateIsExemptFromEarthFaultSelectivityChecks(event);
    expect(protectivedeviceFacadeStub.updateIsExemptFromEarthFaultSelectivityChecks).toHaveBeenCalledWith(
      event.isExempt,
      event.deviceType
    );
  });

  it('should saveCableProtection', () => {
    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.saveCableProtection();
    expect(protectivedeviceFacadeStub.applyCombinationChanges).toHaveBeenCalledWith(projectId, ownerId, locationId);
  });
});
