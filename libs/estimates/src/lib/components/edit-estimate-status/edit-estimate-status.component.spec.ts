import { LicenseFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/persist';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditEstimateStatusComponent } from './edit-estimate-status.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { estimateStatus } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('EditEstimateStatusComponent', () => {
  let component: EditEstimateStatusComponent;
  let fixture: ComponentFixture<EditEstimateStatusComponent>;

  beforeEach(async(() => {
    const estimateFacadeStub = {
      transferWonEstimate: () => {},
      editEstimate: () => {},
      get isErrorOnEstimateTransfer$() {
        return of(false);
      },
      get isSuccessOnEstimateTransfer$() {
        return of(false);
      }
    };

    const licenseFacadeStub = {
      isUkLicenseFlag$: of(false)
    };

    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, UiCommonModule, TranslocoTestingModule],
      declarations: [EditEstimateStatusComponent],
      providers: [
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      status: 'Draft'
    };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should edit estimate with correct status when the transfer pop-up is not shown on onStatusChanged event', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);

    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimate');

    const status: estimateStatus = 'Lost';

    component.onStatusChanged(<any>{ item: { statusKey: status }, previousItem: { statusKey: 'Draft' } });

    expect(component.estimateViewModel.status).toEqual(status);
    expect(spyOnEditEstimate).toHaveBeenCalledWith(component.estimateViewModel);
  });

  it('should not set status or call estimateFacade.editEstimate when the status is the same as current one', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);

    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimate');

    const status: estimateStatus = 'Draft';

    component.onStatusChanged(<any>{ item: { statusKey: status }, previousItem: { statusKey: 'Lost' } });

    expect(component.estimateViewModel.status).toEqual(status);
    expect(spyOnEditEstimate).not.toHaveBeenCalled();
  });

  it('should not set status or call estimateFacade.editEstimate when the transfer pop-up is shown', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimate');

    const status: estimateStatus = 'Won';
    const previousStatus: estimateStatus = 'Pending';

    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      status: previousStatus
    };
    fixture.detectChanges();

    component.isPopupTranferVisible = true;
    component.onStatusChanged(<any>{ item: { statusKey: status }, previousItem: { statusKey: previousStatus } });

    expect(component.estimateViewModel.status).toEqual(previousStatus);
    expect(spyOnEditEstimate).not.toHaveBeenCalled();
  });

  it('should show pop-up transfer window when there is a UK license and Won status', () => {
    const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);

    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      status: 'Lost'
    };
    fixture.detectChanges();

    component.onStatusChanged(<any>{ item: { statusKey: 'Won' }, previousItem: { statusKey: 'Lost' } });

    expect(component.isPopupTranferVisible).toEqual(true);
  });

  it('should not show pop-up transfer window when there is Won status but no UK license', () => {
    const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(false);

    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      status: 'Lost'
    };
    fixture.detectChanges();

    component.onStatusChanged(<any>{ item: { statusKey: 'Won' }, previousItem: { statusKey: 'Lost' } });

    expect(component.isPopupTranferVisible).toEqual(false);
  });

  it('should not show pop-up transfer window when there is a UK license but no Won status', () => {
    const licenseFacade: LicenseFacade = TestBed.get(LicenseFacade);
    licenseFacade.isUkLicenseFlag$ = of(true);

    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      status: 'Won'
    };
    fixture.detectChanges();

    component.onStatusChanged(<any>{ item: { statusKey: 'Lost' }, previousItem: { statusKey: 'Won' } });

    expect(component.isPopupTranferVisible).toEqual(false);
  });

  it('should call estimateFacade.transferWonEstimate and estimateFacade.editEstimate on transferAndSetWonStatus when tranfer is successfully', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const spyOnTransferWonEstimate = spyOn(estimateFacade, 'transferWonEstimate');
    const spyOnEditEstimate = spyOn(estimateFacade, 'editEstimate');
    spyOnProperty(estimateFacade, 'isSuccessOnEstimateTransfer$').and.returnValue(of(true));

    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      id: '1234',
      status: 'Draft'
    };
    fixture.detectChanges();

    component.transferAndSetWonStatus();

    expect(component.estimateViewModel.status).toEqual('Won');
    expect(spyOnTransferWonEstimate).toHaveBeenCalledWith(component.estimateViewModel.id);
    expect(spyOnEditEstimate).toHaveBeenCalledWith(component.estimateViewModel);
  });

  it('should call estimateFacade.transferWonEstimate and setPreviousStatus on transferAndSetWonStatus when tranfer is not successfully', () => {
    const estimateFacade: EstimatesFacade = TestBed.get(EstimatesFacade);
    const spyOnTransferWonEstimate = spyOn(estimateFacade, 'transferWonEstimate');
    spyOnProperty(estimateFacade, 'isErrorOnEstimateTransfer$').and.returnValue(of(true));

    fixture = TestBed.createComponent(EditEstimateStatusComponent);
    component = fixture.componentInstance;
    component.estimateViewModel = <any>{
      id: '1234',
      status: 'Draft'
    };
    fixture.detectChanges();

    component.transferAndSetWonStatus();

    expect(component.estimateViewModel.status).toEqual('Draft');
    expect(spyOnTransferWonEstimate).toHaveBeenCalledWith(component.estimateViewModel.id);
  });
});
