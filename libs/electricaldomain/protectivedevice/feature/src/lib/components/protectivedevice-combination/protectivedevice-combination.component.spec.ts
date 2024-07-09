import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { NavigationServiceAction, Ocpd, ProtectiveDevice } from '../../../../../../common/data-access/src/lib/common.models';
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
      provideMockStore(),
        ProtectivedeviceSelectorNavigationService]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceCombinationComponent);
    component = fixture.componentInstance;
    navigationService = TestBed.inject(ProtectivedeviceSelectorNavigationService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should showPdc', () => {
    let showPdc = component.showPdc(undefined, undefined);
    expect(showPdc).toBe(false);

    showPdc = component.showPdc(null, undefined);
    expect(showPdc).toBe(false);

    let ocpd = {} as Ocpd;
    // ocpd.isMandatory is undefined;
    showPdc = component.showPdc(ocpd, undefined);
    expect(showPdc).toBe(false);

    ocpd.isMandatory = true;
    // ocpd.protectiveDevice is undefined;
    showPdc = component.showPdc(ocpd, undefined);
    expect(showPdc).toBe(false);

    ocpd.protectiveDevice = {} as ProtectiveDevice;
    showPdc = component.showPdc(ocpd, undefined);
    expect(showPdc).toBe(false);
    
    ocpd.protectiveDevice = {} as ProtectiveDevice;
    let rcd = {} as ProtectiveDevice;
    navigationService.action = NavigationServiceAction.Cancel;
    showPdc = component.showPdc(ocpd, rcd);
    expect(showPdc).toBe(true);

    navigationService.action = NavigationServiceAction.Select;
    navigationService.selectionDetailsRetrieved = false;
    showPdc = component.showPdc(ocpd, rcd);
    expect(showPdc).toBe(false);

    navigationService.selectionDetailsRetrieved = true;
    showPdc = component.showPdc(ocpd, rcd);
    expect(showPdc).toBe(true);
  });
});
