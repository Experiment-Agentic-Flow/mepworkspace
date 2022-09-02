import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { LogsComponent } from './logs.component';
import { DxListModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { LogsPartialState } from '../../+state/logs.reducer';
import { of } from 'rxjs';
import { LoggerConfigService } from '../../services/logger-config.service';
import { LogsFacade } from '../../+state/logs.facade';

describe('LogsComponent', () => {
  let component: LogsComponent;
  let fixture: ComponentFixture<LogsComponent>;
  let storeStub: Store<LogsPartialState>;

  beforeEach(
    waitForAsync(() => {
      storeStub = <any>{
        select() {
          return of();
        },
        dispatch() {},
        pipe() {},
      };

      const logsFacade: LogsFacade = <any>{
        get allLogs$() {
          return;
        },
        loadUserLogs() {},
      };

      TestBed.configureTestingModule({
        imports: [DxListModule, DxPopupModule, DxTemplateModule],
        declarations: [LogsComponent],
        providers: [
          { provide: Store, useFactory: () => storeStub },
          { provide: LogsFacade, useFactory: () => logsFacade },
          { provide: LoggerConfigService, useValue: {} },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(LogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show log when showLogs() is called', () => {
    component.popupVisible = false;
    component.showLogs();
    expect(component.popupVisible).toBe(true);
  });
});
