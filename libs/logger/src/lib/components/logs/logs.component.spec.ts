import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LogsComponent } from './logs.component';
import { DxListModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { LogsPartialState } from '../../+state/logs.reducer';
import { of } from 'rxjs';
import { LoggerConfigService } from '../../services/logger-config.service';

describe('LogsComponent', () => {
  let component: LogsComponent;
  let fixture: ComponentFixture<LogsComponent>;
  let storeStub: Store<LogsPartialState>;


  beforeEach(async(() => {
    storeStub = <any>{ select() { return of(); }, dispatch() {}, pipe() {} };

    TestBed.configureTestingModule({
      imports: [DxListModule,
        DxPopupModule,
        DxTemplateModule
      ],
      declarations: [ LogsComponent ],
      providers:[
        { provide: Store, useFactory: () => storeStub },
        { provide: LoggerConfigService, useValue: {}}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LogsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
