import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { JobItemComponent } from './job-item.component';
import { DevextremeTestDoublesModule, DxiItemTestDoubleComponent } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { of } from 'rxjs';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { StateService, CreateJobItemMultiSizeViewModel } from '@hcworkspace/hcui/legacy/takeoff/data-access';
import { PicklistsFacade } from '@hcworkspace/hcui/legacy/picklist/data-access';
import { By } from '@angular/platform-browser';

describe('JobItemComponent', () => {
  let component: JobItemComponent;
  let fixture: ComponentFixture<JobItemComponent>;

  const picklistFacadeStub = <any>{
    allPicklistParts$: of([]),
    allPicklists$: of([]),
    takeoffPicklistId$: of({}),
    unloadPricing() {},
    loadedFlatSystems$: of([]),
  };

  const takeoffStateServiceStub = <any>{
    isCHLicense$: of(),
    hideSystems$: of(),
  };

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [DevextremeTestDoublesModule, HttpClientTestingModule, TranslocoTestingModule],
        declarations: [JobItemComponent],
        providers: [
          { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
          { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
          { provide: StateService, useFactory: () => takeoffStateServiceStub },
          { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        ],
      }).compileComponents();
    })
  );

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
        },
      },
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
        },
      },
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
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isCHLicense$ = of(true);

    fixture = TestBed.createComponent(JobItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const fieldSizeOne = fixture.debugElement
      .queryAll(By.directive(DxiItemTestDoubleComponent))
      .map((c) => c.injector.get(DxiItemTestDoubleComponent))
      .find((c) => c.dataField === 'sizeOne');

    expect(fieldSizeOne.visible).toBeFalsy();

    const fieldSizeTwo = fixture.debugElement
      .queryAll(By.directive(DxiItemTestDoubleComponent))
      .map((c) => c.injector.get(DxiItemTestDoubleComponent))
      .find((c) => c.dataField === 'sizeTwo');

    expect(fieldSizeTwo.visible).toBeFalsy();

    const fieldSizeThree = fixture.debugElement
      .queryAll(By.directive(DxiItemTestDoubleComponent))
      .map((c) => c.injector.get(DxiItemTestDoubleComponent))
      .find((c) => c.dataField === 'sizeThree');

    expect(fieldSizeThree.visible).toBeFalsy();
  });

  it('should set the visible attribute to false for picklist when hideSystems$ is true', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.hideSystems$ = of(true);

    fixture = TestBed.createComponent(JobItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const fieldPicklistId = fixture.debugElement
      .queryAll(By.directive(DxiItemTestDoubleComponent))
      .map((c) => c.injector.get(DxiItemTestDoubleComponent))
      .find((c) => c.dataField === 'picklistId');

    expect(fieldPicklistId.visible).toBeFalsy();
  });
});
