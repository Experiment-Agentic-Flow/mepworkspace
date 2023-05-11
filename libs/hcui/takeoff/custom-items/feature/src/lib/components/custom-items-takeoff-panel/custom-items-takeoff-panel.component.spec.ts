import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MEPFormTemplateDirective } from 'libs/hcui/takeoff/shared/feature/src/lib/directives/mep-form-template.directive';
import { MockComponent, MockDirective, ngMocks } from 'ng-mocks';
import { CustomItemsTakeoffDetailComponent } from '../custom-items-takeoff-detail/custom-items-takeoff-detail.component';
import { CustomItemsTakeoffPanelComponent } from './custom-items-takeoff-panel.component';
import { FormGroup } from '@angular/forms';

describe('CustomItemsTakeoffPanelComponent', () => {
  let component: CustomItemsTakeoffPanelComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffPanelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        CustomItemsTakeoffPanelComponent,
        MockComponent(TakeoffPanelComponent),
        MockComponent(CustomItemsTakeoffDetailComponent),
        MockDirective(MEPFormTemplateDirective),
      ],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(CustomItemsTakeoffPanelComponent);
    component = fixture.componentInstance;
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

  it('should send takeoffForm to detail component', () => {
    initComponent();

    const expectedForm = new FormGroup({});
    const mockDirective = ngMocks.findInstance(MEPFormTemplateDirective);
    ngMocks.render(mockDirective, mockDirective, expectedForm);

    const detailComponent = fixture.debugElement
      .query(By.directive(CustomItemsTakeoffDetailComponent))
      .injector.get(CustomItemsTakeoffDetailComponent);

    expect(detailComponent).toBeTruthy();
    expect(detailComponent.takeoffForm).toBe(expectedForm);
  });
});
