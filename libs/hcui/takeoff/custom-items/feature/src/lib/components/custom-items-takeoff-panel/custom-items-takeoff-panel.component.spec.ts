import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { CustomItemsTakeoffPanelComponent } from './custom-items-takeoff-panel.component';
import { EMPTY, of } from 'rxjs';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { TakeoffMeasureComponent, TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { FormGroup } from '@angular/forms';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';

describe('CustomItemsTakeoffPanelComponent', () => {
  let component: CustomItemsTakeoffPanelComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffPanelComponent>;

  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;

  beforeEach(waitForAsync(() => {
    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    spyOnAllFunctions(customItemsTakeoffFacade);
    customItemsTakeoffFacade.measureType$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        CustomItemsTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffMeasureComponent),
        MockDirective(MEPFormTemplateDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
      ],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(CustomItemsTakeoffPanelComponent);
    component = fixture.componentInstance;
    component.customItemsTakeoffForm = new FormGroup([]);
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    initComponent();
    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.sharedTakeoffFeature.takeoffPanel.takeoffItem');
  });

  describe('ngOnInit', () => {
    [
      { measureType: ItemMeasureType.Length, isCountDisabled: true },
      { measureType: ItemMeasureType.Count, isCountDisabled: false },
    ].forEach((testCase) => {
      it(`should set isCountDisabled on ${testCase.isCountDisabled} when measure type is ${testCase.measureType}`, (done) => {
        customItemsTakeoffFacade.measureType$ = of(testCase.measureType);
        initComponent();

        component.isCountDisabled$.subscribe((result) => {
          expect(result).toEqual(testCase.isCountDisabled);
          done();
        });
      });
    });

    [
      { measureType: ItemMeasureType.Length, isLengthDisabled: false },
      { measureType: ItemMeasureType.Count, isLengthDisabled: true },
    ].forEach((testCase) => {
      it(`should set isLengthDisabled on ${testCase.isLengthDisabled} when measure type is ${testCase.measureType}`, (done) => {
        customItemsTakeoffFacade.measureType$ = of(testCase.measureType);
        initComponent();

        component.isLengthDisabled$.subscribe((result) => {
          expect(result).toEqual(testCase.isLengthDisabled);
          done();
        });
      });
    });
  });
});
