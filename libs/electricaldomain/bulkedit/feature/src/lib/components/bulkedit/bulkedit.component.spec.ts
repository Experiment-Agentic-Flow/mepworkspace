import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { BulkEditApplyService, BulkEditFacade } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { BulkEditComponent } from './bulkedit.component';
import { getTranslatedColumnCaption } from '../../utils/transloco.utils';

describe('BulkEditComponent', () => {
  let component: BulkEditComponent;
  let fixture: ComponentFixture<BulkEditComponent>;

  const bulkEditApplyServiceMock = {
    triggerApply: jest.fn(),
  } as unknown as BulkEditApplyService;

  const bulkEditFacadeMock = {
    batchApplyingSignal: signal(false),
    batchUpdatingSignal: signal(false),
    modifiedCableIdsSignal: signal<string[]>([]),
  } as unknown as BulkEditFacade;

  const activatedRouteMock = {
    snapshot: {
      queryParamMap: {
        get: jest.fn().mockReturnValue(null),
      },
    },
  } as unknown as ActivatedRoute;

  beforeEach(async () => {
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
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
        { provide: ActivatedRoute, useValue: activatedRouteMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should return fallback when translation key is missing', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const result = getTranslatedColumnCaption(translocoService, 'protectiveDevice.columns.ownerName', 'Owner Name');

    expect(result).toBe('Owner Name');
  });

  it('should return translated value when translation exists', () => {
    const translocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockReturnValue('Owner Label');

    const result = getTranslatedColumnCaption(translocoService, 'protectiveDevice.columns.ownerName', 'Owner Name');

    expect(result).toBe('Owner Label');
  });
});
