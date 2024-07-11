import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { provideMockStore } from '@ngrx/store/testing';
import { ProtectivedeviceSelectorNavigationService } from 'libs/electricaldomain/common/data-access/src/lib/services/protectivedevice-selector-navigationService';
import { ProtectivedeviceFacade } from 'libs/electricaldomain/protectivedevice/data-access/src/lib/+state/protectivedevice.facade';
import { MockService } from 'ng-mocks';
import { SupplyProtectionComponent } from './supply-protection.component';

describe('SupplyProtectionComponent', () => {
  let component: SupplyProtectionComponent;
  let fixture: ComponentFixture<SupplyProtectionComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;
  let navigationService: ProtectivedeviceSelectorNavigationService;

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    await TestBed.configureTestingModule({
      imports: [
        SupplyProtectionComponent,
        RouterModule.forRoot([])
      ],
      providers: [
        { provide: ProtectivedeviceFacade, useValue: protectivedeviceFacadeStub },
        provideMockStore()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyProtectionComponent);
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