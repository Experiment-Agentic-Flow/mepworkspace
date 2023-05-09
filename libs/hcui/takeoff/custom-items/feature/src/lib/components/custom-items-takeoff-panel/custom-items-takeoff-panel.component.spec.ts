import { By } from '@angular/platform-browser';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import {
  ItemCatalogNumberComponent,
  ItemDescriptionComponent,
} from '@hcworkspace/shared/estimating/user-interface/content';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { ItemSizeComponent } from 'libs/shared/estimating/user-interface/content/src/lib/components/item-size/item-size.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { CustomItemsTakeoffPanelComponent } from './custom-items-takeoff-panel.component';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';

describe('CustomItemsTakeoffPanelComponent', () => {
  let component: CustomItemsTakeoffPanelComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffPanelComponent>;
  let customItemsTakeoffFacade: CustomItemsTakeoffFacade;
  let sharedTakeoffFacade: SharedTakeoffFacade;

  beforeEach(waitForAsync(() => {
    customItemsTakeoffFacade = MockService(CustomItemsTakeoffFacade);
    spyOnAllFunctions(customItemsTakeoffFacade);
    customItemsTakeoffFacade.measureType$ = EMPTY;
    customItemsTakeoffFacade.contentSize$ = EMPTY;

    sharedTakeoffFacade = MockService(SharedTakeoffFacade);
    spyOnAllFunctions(sharedTakeoffFacade);
    sharedTakeoffFacade.activeTakeoff$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        CustomItemsTakeoffPanelComponent,

        MockComponent(TakeoffPanelComponent),
        MockComponent(TakeoffMeasureComponent),
        MockComponent(ItemDescriptionComponent),
        MockComponent(ItemCatalogNumberComponent),
        MockComponent(ItemSizeComponent),
        MockDirective(MEPFormTemplateDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: CustomItemsTakeoffFacade, useValue: customItemsTakeoffFacade },
        { provide: SharedTakeoffFacade, useValue: sharedTakeoffFacade },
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

  it('should set contentSize with value from customItemsTakeoffFacade', () => {
    customItemsTakeoffFacade.contentSize$ = of('1x2x3');
    initComponent();

    expect(component.contentSize).toEqual('1x2x3');
  });

  it('should set takeoffDetail with values from sharedTakeoffFacade', () => {
    const takeoffDetail: ActiveTakeoff = {
      catalog: Catalog.Custom,
      catalogNumber: 'catalogNumber',
      description: 'itemDescription',
      itemId: 'itemId',
    } as ActiveTakeoff;
    sharedTakeoffFacade.activeTakeoff$ = of(takeoffDetail);
    initComponent();

    expect(component.takeoffDetail).toEqual(takeoffDetail);
  });
});
