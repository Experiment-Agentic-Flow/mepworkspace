import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BulkEditCableComponent } from './bulkedit-cable.component';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';
import { signal } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('BulkEditCableComponent', () => {
  let component: BulkEditCableComponent;
  let fixture: ComponentFixture<BulkEditCableComponent>;

  const cableFacadeStub = {
    bulkCablesSignal: signal([]),
    bulkCablesLoadedSignal: signal(false),
    getBulkCables: jest.fn(),
  };

  const activatedRouteStub = {
    parent: {
      snapshot: {
        paramMap: {
          get: (key: string) => (key === 'projectId' ? 'test-project-id' : null),
        },
      },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        BulkEditCableComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: CableFacade, useValue: cableFacadeStub },
        { provide: ActivatedRoute, useValue: activatedRouteStub },
        provideMockStore(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BulkEditCableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getBulkCables on the facade with the projectId from the parent route', () => {
    expect(cableFacadeStub.getBulkCables).toHaveBeenCalledWith('test-project-id');
  });
});
