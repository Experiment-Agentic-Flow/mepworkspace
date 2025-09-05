import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { CircuitProtectionDeviceType, DeviceCombinationEntity } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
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

  beforeEach(async () => {
    deviceCombinationEntity = undefined;
    deviceCombinationEntitySubject = new BehaviorSubject<DeviceCombinationEntity | undefined>(deviceCombinationEntity);

    protectivedeviceFacadeStub = {
      handleNavigationAction: jasmine.createSpy('handleNavigationAction'),
      getCombinationOptionsForConductor: jasmine.createSpy('getCombinationOptionsForConductor'),
      addDevice: jasmine.createSpy('addDevice'),
      removeDevice: jasmine.createSpy('removeDevice'),
      applyCombinationChanges: jasmine.createSpy('applyCombinationChanges'),
      deviceCombinationEntity$: deviceCombinationEntitySubject.asObservable(),
    };

    await TestBed.configureTestingModule({
      imports: [
        CableProtectionComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableProtectionComponent);
    component = fixture.componentInstance;

    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    navigationService.showPdc = jasmine.createSpy('showPdc');

    saveService = TestBed.inject(ProtectivedeviceSaveService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.subscriptions.length).toBe(2);
  });

  describe('ngOnInit', () => {
    it('should ngOnInit -> handleNavigationAction', () => {
      const projectId = 'projectId';
      const cableId = 'cableId';
      const ownerId = 'ownerId';
      const locationId = 'locationId';
      component.projectId = projectId;
      component.cableId = cableId;
      component.ownerId = ownerId;
      component.locationId = locationId;

      component.ngOnInit()

      expect(protectivedeviceFacadeStub.handleNavigationAction).toHaveBeenCalledWith(projectId, ownerId, locationId);
    });

    it('should ngOnInit -> getCombinationOptionsForConductor', () => {
      const projectId = 'projectId';
      const cableId = 'cableId';
      component.projectId = projectId;
      component.cableId = cableId;
      component.ownerId = undefined;
      component.locationId = undefined;

      component.ngOnInit()

      expect(protectivedeviceFacadeStub.getCombinationOptionsForConductor).toHaveBeenCalledWith(projectId, cableId);
    });

    it('should ngOnInit -> deviceCombinationEntity$', () => {
      const ownerId = 'ownerId';
      const locationId = 'locationId';
      deviceCombinationEntity = {
        options: {
          conductor: {
            ownerId: ownerId,
            locationId: locationId,
            isConnectedUpstream: true
          }
        }
      } as DeviceCombinationEntity;
      deviceCombinationEntitySubject.next(deviceCombinationEntity);

      component.ngOnInit()

      expect(component.ownerId).toBe(ownerId);
      expect(component.locationId).toBe(locationId);
      expect(component.isConnectedUpstream).toBeTrue();
    });

    it('should ngOnInit -> saveService', () => {
      component.saveCableProtection = jasmine.createSpy('saveCableProtection'),

      saveService.saveProtectionEvent.next();
      expect(component.saveCableProtection).toHaveBeenCalled();
    });
  });

  it('should unsubscribe from subscription on ngOnDestroy', () => {
    const subscription0 = new Subscription();
    component.subscriptions.push(subscription0);
    subscription0.unsubscribe = jasmine.createSpy('unsubscribe');

    const subscription1 = new Subscription();
    component.subscriptions.push(subscription1);
    subscription1.unsubscribe = jasmine.createSpy('unsubscribe');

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

      expect(showPdc).toBeFalse();
      expect(navigationService.showPdc).not.toHaveBeenCalledWith(undefined);
    });
  });

  it('should onAddDevice', () => {
    const projectId = 'projectId';
    const ownerId = 'ownerId';
    const locationId = 'locationId';
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;
    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.onAddDevice(deviceType);
    expect(protectivedeviceFacadeStub.addDevice).toHaveBeenCalledWith(projectId, ownerId, locationId, deviceType);
  });

  it('should onRemoveDevice', () => {
    const deviceType = CircuitProtectionDeviceType.AddOnRcd;

    component.onRemoveDevice(deviceType);

    expect(protectivedeviceFacadeStub.removeDevice).toHaveBeenCalledWith(deviceType);
  });

  it('should saveCableProtection', () => {
    const projectId = 'projectId';
    const ownerId = 'ownerId';
    const locationId = 'locationId';

    component.projectId = projectId;
    component.ownerId = ownerId;
    component.locationId = locationId;

    component.saveCableProtection();
    expect(protectivedeviceFacadeStub.applyCombinationChanges).toHaveBeenCalledWith(projectId, ownerId, locationId);
  });
});
