import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { StoreModule, Store } from '@ngrx/store';
import { HttpClientModule } from '@angular/common/http';
import { of } from 'rxjs';
import { SystemwbsesFacade, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { WbsItemRowComponent } from './wbs-item-row.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { WbsComponent } from '../../../containers/wbs/wbs.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';

// Implementation is work in progress
xdescribe('WbsItemsRowComponent', () => {
  let component: WbsItemRowComponent;
  let fixture: ComponentFixture<WbsItemRowComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get createdWbsType$() {
        return of([]);
      },

      loadAllSystemWbses() {}
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsitems$() {
        return of([]);
      },

      loadAll() {}
    };

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        StoreModule.forRoot({})
      ],
      declarations: [WbsComponent, WbsItemsContainerComponent, WbsItemRowComponent],
      providers: [
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
