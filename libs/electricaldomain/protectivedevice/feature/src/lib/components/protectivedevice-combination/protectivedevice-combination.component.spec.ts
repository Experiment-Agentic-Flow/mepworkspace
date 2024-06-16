import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { Ocpd, ProtectiveDevice } from '../../../../../../common/data-access/src/lib/common.models';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { GetCombinationResponse } from '../../../../../data-access/src/lib/+state/protectivedevice.models';
import { ProtectivedeviceCombinationComponent } from './protectivedevice-combination.component';

describe('ProtectivedeviceCombinationComponent', () => {
  let component: ProtectivedeviceCombinationComponent;
  let fixture: ComponentFixture<ProtectivedeviceCombinationComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceCombinationComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })
      ],
      providers: [{ provide: ProtectivedeviceFacade, protectivedeviceFacadeStub }, provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceCombinationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should showPdc', () => {
    let showPdc = component.showPdc(undefined);
    expect(showPdc).toBe(false);

    showPdc = component.showPdc(null);
    expect(showPdc).toBe(false);

    let getCombinationResponse = {} as GetCombinationResponse;
    // getCombinationResponse.ocpd is undefined;
    showPdc = component.showPdc(getCombinationResponse);
    expect(showPdc).toBe(false);

    getCombinationResponse.ocpd = null;
    showPdc = component.showPdc(getCombinationResponse);
    expect(showPdc).toBe(false);

    getCombinationResponse.ocpd = {} as Ocpd;
    // getCombinationResponse.ocpd.isOcpdMandatory is undefined;
    showPdc = component.showPdc(getCombinationResponse);
    expect(showPdc).toBe(false);

    getCombinationResponse.ocpd.isOcpdMandatory = true;
    // getCombinationResponse.ocpd.protectiveDevice is undefined;
    showPdc = component.showPdc(getCombinationResponse);
    expect(showPdc).toBe(false);

    getCombinationResponse.ocpd.protectiveDevice = {} as ProtectiveDevice;
    showPdc = component.showPdc(getCombinationResponse);
    expect(showPdc).toBe(true);
  });
});
