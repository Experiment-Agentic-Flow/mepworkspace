import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { WbsComponent } from './wbs.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';

describe('WbsComponent', () => {
  let component: WbsComponent;
  let fixture: ComponentFixture<WbsComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get createdWbsType$() { return of([]); },

      loadAllSystemWbses() { },
    }

    TestBed.configureTestingModule({
      imports:[RouterTestingModule,MatIconModule,FormsModule, HttpClientModule,TwineCommonModule, StoreModule.forRoot({})],
      declarations: [WbsComponent],
      providers: [{provide: Store},
                  {provide: SystemwbsesFacade,  useFactory: () => systemWbsesFacadeStub},
                 ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
