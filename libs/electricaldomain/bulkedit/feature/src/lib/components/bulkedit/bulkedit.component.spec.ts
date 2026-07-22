import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { BulkEditApplyService, BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { BulkEditComponent } from './bulkedit.component';
import { getTranslatedColumnCaption } from '../../utils/transloco.utils';

type BulkEditFacadeMock = {
  batchApplyingSignal: WritableSignal<boolean>;
  batchApplyingProtectiveDevicesSignal: WritableSignal<boolean>;
  batchUpdatingSignal: WritableSignal<boolean>;
  batchUpdatingProtectiveDevicesSignal: WritableSignal<boolean>;
  modifiedCableIdsSignal: WritableSignal<string[]>;
  modifiedProtectiveDeviceKeysSignal: WritableSignal<string[]>;
};

describe('BulkEditComponent', () => {
  let component: BulkEditComponent;
  let fixture: ComponentFixture<BulkEditComponent>;
  let translocoService: TranslocoService;
  let bulkEditFacadeMock: BulkEditFacadeMock;

  const bulkEditApplyServiceMock = {
    triggerApply: jest.fn(),
  } as unknown as BulkEditApplyService;

  const activatedRouteMock = {
    snapshot: {
      queryParamMap: {
        get: jest.fn().mockReturnValue(null),
      },
    },
  } as unknown as ActivatedRoute;

  beforeEach(async () => {
    jest.resetAllMocks();

    bulkEditFacadeMock = {
      batchApplyingSignal: signal(false),
      batchApplyingProtectiveDevicesSignal: signal(false),
      batchUpdatingSignal: signal(false),
      batchUpdatingProtectiveDevicesSignal: signal(false),
      modifiedCableIdsSignal: signal<string[]>([]),
      modifiedProtectiveDeviceKeysSignal: signal<string[]>([]),
    };

    await TestBed.configureTestingModule({
      imports: [
        BulkEditComponent,
        TranslocoTestingModule.forRoot({
          langs: {},
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: BulkEditApplyService, useValue: bulkEditApplyServiceMock },
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock as unknown as BulkEditFacade },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditComponent);
    component = fixture.componentInstance;
    translocoService = TestBed.inject(TranslocoService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return fallback when translation key is missing', () => {
    const result = getTranslatedColumnCaption(translocoService, 'protectiveDevice.columns.ownerName', 'Owner Name');

    expect(result).toBe('Owner Name');
  });

  it('should return translated value when translation exists', () => {
    jest.spyOn(translocoService, 'translate').mockReturnValue('Owner Label');

    const result = getTranslatedColumnCaption(translocoService, 'protectiveDevice.columns.ownerName', 'Owner Name');

    expect(result).toBe('Owner Label');
  });

  it('should trigger the registered apply handler when onApplyClick is called', () => {
    component.onApplyClick();

    expect(bulkEditApplyServiceMock.triggerApply).toHaveBeenCalled();
  });

  it('should report applying when cable batch apply is in progress', () => {
    bulkEditFacadeMock.batchApplyingSignal.set(true);

    expect(component.applying()).toBe(true);
  });

  it('should report applying when protective-device batch apply is in progress', () => {
    bulkEditFacadeMock.batchApplyingProtectiveDevicesSignal.set(true);

    expect(component.applying()).toBe(true);
  });

  it('should report updating when cable batch update is in progress', () => {
    bulkEditFacadeMock.batchUpdatingSignal.set(true);

    expect(component.updating()).toBe(true);
  });

  it('should report updating when protective-device batch update is in progress', () => {
    bulkEditFacadeMock.batchUpdatingProtectiveDevicesSignal.set(true);

    expect(component.updating()).toBe(true);
  });

  it('should disable apply when nothing has been modified', () => {
    bulkEditFacadeMock.modifiedCableIdsSignal.set([]);
    bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal.set([]);

    expect(component.applyDisabled()).toBe(true);
  });

  it('should enable apply when cable changes exist and no apply or update is running', () => {
    bulkEditFacadeMock.modifiedCableIdsSignal.set(['cable-1']);

    expect(component.applyDisabled()).toBe(false);
  });

  it('should enable apply when protective-device changes exist and no apply or update is running', () => {
    bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal.set(['owner-1|loc-1']);

    expect(component.applyDisabled()).toBe(false);
  });

  it('should disable apply when an apply is in progress even if changes exist', () => {
    bulkEditFacadeMock.modifiedCableIdsSignal.set(['cable-1']);
    bulkEditFacadeMock.batchApplyingSignal.set(true);

    expect(component.applyDisabled()).toBe(true);
  });

  it('should disable apply when an update is in progress even if changes exist', () => {
    bulkEditFacadeMock.modifiedProtectiveDeviceKeysSignal.set(['owner-1|loc-1']);
    bulkEditFacadeMock.batchUpdatingProtectiveDevicesSignal.set(true);

    expect(component.applyDisabled()).toBe(true);
  });

  it('should set the active language from the query param when it is valid', async () => {
    activatedRouteMock.snapshot.queryParamMap.get = jest
      .fn()
      .mockImplementation((key: string) => (key === 'lang' ? 'en' : null));

    fixture = TestBed.createComponent(BulkEditComponent);
    component = fixture.componentInstance;
    const setActiveLangSpy = jest.spyOn(component.translocoService, 'setActiveLang');

    component = TestBed.createComponent(BulkEditComponent).componentInstance;

    expect(setActiveLangSpy).toHaveBeenCalledWith('en');
  });

  it('should fall back to en when the query param language is invalid', () => {
    activatedRouteMock.snapshot.queryParamMap.get = jest
      .fn()
      .mockImplementation((key: string) => (key === 'lang' ? 'invalid-lang' : null));

    const setActiveLangSpy = jest.spyOn(translocoService, 'setActiveLang');

    fixture = TestBed.createComponent(BulkEditComponent);
    component = fixture.componentInstance;

    expect(setActiveLangSpy).toHaveBeenCalledWith('en');
  });
});
