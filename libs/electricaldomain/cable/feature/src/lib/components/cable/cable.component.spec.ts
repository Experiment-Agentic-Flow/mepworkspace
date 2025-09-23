import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { CableFacade, CableState, ViewCable } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store, StoreModule } from '@ngrx/store';
import { ProtectivedeviceSaveService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-save-service';
import * as CableActions from '../../../../../data-access/src/lib/+state/cable.actions';
import { CableComponent } from './cable.component';
import { ProtectivedeviceFacade } from '@hcworkspace/electricaldomain/protectivedevice/data-access';

interface TestSchema {
  supply: CableState;
}

describe('CableComponent', () => {
  let component: CableComponent;
  let fixture: ComponentFixture<CableComponent>;
  let store: Store<TestSchema>;
  let saveService: jest.Mocked<ProtectivedeviceSaveService>;

  beforeEach(async () => {
    saveService = { emitSaveProtectionEvent: jest.fn() } as unknown as jest.Mocked<ProtectivedeviceSaveService>;
    await TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        RouterModule.forRoot([]),
        CableComponent,
        BrowserAnimationsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        { provide: CableFacade },
        { provide: ProtectivedeviceFacade },
        { provide: ProtectivedeviceSaveService, useValue: saveService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CableComponent);
    component = fixture.componentInstance;

    store = TestBed.inject(Store);
    jest.spyOn(store, 'dispatch');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('saveCable -> should dispatch applyCableChanges action and call emitSaveProtectionEvent', () => {
    const projectId = 'projectId';
    const cableId = 'cableId';
    const cable = {} as ViewCable;

    component.saveCable(projectId, cableId, cable);

    expect(store.dispatch).toHaveBeenCalledWith(CableActions.applyCableChanges({ projectId, cableId, cable }));
    expect(saveService.emitSaveProtectionEvent).toHaveBeenCalled();
  });
});
