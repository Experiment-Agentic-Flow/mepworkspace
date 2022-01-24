import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastNotificationComponent } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockComponent } from 'ng-mocks';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { DebugToolsPanelComponent } from './debug-tools-panel.component';

describe('DebugToolsPanelComponent', () => {
  let component: DebugToolsPanelComponent;
  let fixture: ComponentFixture<DebugToolsPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      declarations: [
        DebugToolsPanelComponent,
        MockComponent(ToastNotificationComponent)]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DebugToolsPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
