import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { JobItemComponent } from './job-item.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';
import { PicklistsFacade, PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { NewJobItemViewModel } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';


describe('JobItemComponent', () => {
  let component: JobItemComponent;
  let fixture: ComponentFixture<JobItemComponent>;

  let picklistFacadeStub = <any> {
    allPicklistParts$: of([]),
    allPicklists$: of([]),
    takeoffPicklistId$: of({}),
    unloadPricing() {},
    loadedFlatSystems$: of([])
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, TranslocoTestingModule],
      declarations: [ JobItemComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: PersistConfigService, useValue: {} },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(JobItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should enable size 2 on size 1 changed', () => {
    component.sizeOneChanged();
    expect(component.disableSizeTwoCb.disabled).toBe(false);
  });

  it('should enable size 3 on size 2 changed', () => {
    component.sizeTwoChanged();
    expect(component.disableSizeThreeCb.disabled).toBe(false);
  });

  it('should emit cancel on cancel', () => {
    component.jobItemForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };
    spyOn(component.cancelItem, 'emit');
    component.onCancel();
    fixture.detectChanges();
    expect(component.cancelItem.emit).toHaveBeenCalled();
  });

  it('should emit on form submit', () => {
    component.jobItemForm = <any>{ instance: { resetValues() {}, validate() {return {isValid:true}} } };
    const spy = spyOn(component.createItem, 'emit');

    const job = new NewJobItemViewModel();
    job.estimateId = '1';
    job.itemType = true;
    component.jobItem = job;

    component.onFormSubmit();

    expect(spy).toHaveBeenCalled();
  })


});
