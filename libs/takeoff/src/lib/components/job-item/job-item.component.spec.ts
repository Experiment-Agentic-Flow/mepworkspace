import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { JobItemComponent } from './job-item.component';
import { DevextremeTestDoublesModule } from '@hcworkspace/devextreme-test-doubles';
import { of } from 'rxjs';
import { PersistConfigService } from '@hcworkspace/persist';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StateService, CreateJobItemMultiSizeViewModel } from '@hcworkspace/hcui/takeoff/data-access';
import { PicklistsFacade } from '@hcworkspace/hcui/picklist/data-access';

describe('JobItemComponent', () => {
  let component: JobItemComponent;
  let fixture: ComponentFixture<JobItemComponent>;

  const picklistFacadeStub = <any>{
    allPicklistParts$: of([]),
    allPicklists$: of([]),
    takeoffPicklistId$: of({}),
    unloadPricing() {},
    loadedFlatSystems$: of([])
  };

  const takeoffStateServiceStub = <any>{
    isCHLicense$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevextremeTestDoublesModule, HttpClientTestingModule, TranslocoTestingModule],
      declarations: [JobItemComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: PersistConfigService, useValue: {} },
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: StateService, useFactory: () => takeoffStateServiceStub }
      ]
    }).compileComponents();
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
    expect(component.isSizeTwoDisabled).toBe(false);
  });

  it('should enable size 3 on size 2 changed', () => {
    component.sizeTwoChanged();
    expect(component.isSizeThreeDisabled).toBe(false);
  });

  it('should emit cancel on cancel', () => {
    component.isSizeTwoDisabled = false;
    component.isSizeThreeDisabled = false;
    component.jobItemForm = <any>{
      instance: {
        resetValues() {},
        validate() {
          return { isValid: true };
        }
      }
    };
    spyOn(component.cancelItem, 'emit');
    component.onCancel();
    fixture.detectChanges();
    expect(component.cancelItem.emit).toHaveBeenCalled();
    expect(component.isSizeTwoDisabled).toEqual(true);
    expect(component.isSizeThreeDisabled).toEqual(true);
  });

  it('should emit on form submit', () => {
    component.jobItemForm = <any>{
      instance: {
        resetValues() {},
        validate() {
          return { isValid: true };
        }
      }
    };
    const spy = spyOn(component.createItem, 'emit');

    const job = new CreateJobItemMultiSizeViewModel();
    job.estimateId = '1';
    job.itemType = true;
    component.jobItem = job;

    component.onFormSubmit();

    expect(spy).toHaveBeenCalled();
  });

  it('should set the visible attributes to false for sizes when is CH license', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.isCHLicense$ = of(true);

    fixture = TestBed.createComponent(JobItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.sizeOneCb.visible).toBe(false);
    expect(component.sizeTwoCb.visible).toBe(false);
    expect(component.sizeThreeCb.visible).toBe(false);
  });
});
