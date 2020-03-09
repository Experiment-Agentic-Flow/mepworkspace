import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EditEstimateStatusComponent } from './edit-estimate-status.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { UiCommonModule } from '@hcworkspace/ui-common';
import { estimateStatus } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('EditEstimateStatusComponent', () => {
  let component: EditEstimateStatusComponent;
  let fixture: ComponentFixture<EditEstimateStatusComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, UiCommonModule, TranslocoTestingModule],
      declarations: [EditEstimateStatusComponent]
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

  it('should set status and emit estimateStatus with estimateViewModel on onStatusChanged event', () => {
    const spyOnEstimateStatus = spyOn(component.estimateStatus, 'emit');

    const status: estimateStatus = 'Lost';

    component.onStatusChanged(<any>{ item: { statusKey: status } });

    expect(component.estimateViewModel.status).toEqual(status);
    expect(spyOnEstimateStatus).toHaveBeenCalledWith(component.estimateViewModel);
  });

  it('should not set status or emit estimateStatus when the status is the same as current one', () => {
    const spyOnEstimateStatus = spyOn(component.estimateStatus, 'emit');

    const status: estimateStatus = 'Draft';

    component.onStatusChanged(<any>{ item: { statusKey: status } });

    expect(component.estimateViewModel.status).toEqual(status);
    expect(spyOnEstimateStatus).not.toHaveBeenCalled();
  });
});
