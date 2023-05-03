import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TakeoffPanelComponent } from '@hcworkspace/hcui/takeoff/shared/feature';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { CustomItemsTakeoffPanelComponent } from './custom-items-takeoff-panel.component';

describe('CustomItemsTakeoffPanelComponent', () => {
  let component: CustomItemsTakeoffPanelComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffPanelComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [CustomItemsTakeoffPanelComponent, MockComponent(TakeoffPanelComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomItemsTakeoffPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the translated panel title', () => {
    let panel = fixture.debugElement.query(By.directive(TakeoffPanelComponent)).injector.get(TakeoffPanelComponent);
    expect(panel.title).toEqual('en.sharedTakeoffFeature.takeoffPanel.takeoffItem');
  });
});
