import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ProtectivedeviceSelectorNavigationService } from '../../../../../../common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { ProtectivedeviceCombinationComponent } from './protectivedevice-combination.component';

describe('ProtectivedeviceCombinationComponent', () => {
  let component: ProtectivedeviceCombinationComponent;
  let fixture: ComponentFixture<ProtectivedeviceCombinationComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;
  let navigationService: ProtectivedeviceSelectorNavigationService;

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceCombinationComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [{ provide: ProtectivedeviceFacade, protectivedeviceFacadeStub },
      provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceCombinationComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should ngOnInit -> handleNavigationAction', () => {
    // Remark:
    // The logic inside the handleNavigationAction method is thoroughly tested in the protectivedevice.facade.spec.ts file.
    // This test is mainly created to call component.ngOnInit -> handleNavigationAction.
    component.ngOnInit()
  });

  it('should showPdc', () => {
    // Remark:
    // The logic inside the showPdc method is thoroughly tested in the protectivedevice.facade.spec.ts file.
    // This test is mainly created to call component.showPdc.
    component.showPdc(undefined, undefined);
  });
});
