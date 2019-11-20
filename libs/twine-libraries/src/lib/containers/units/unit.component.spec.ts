import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UnitComponent } from './unit.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { StoreModule, Store } from '@ngrx/store';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';

xdescribe('UnitComponent', () => {
  let component: UnitComponent;
  let fixture: ComponentFixture<UnitComponent>;

  beforeEach(async(() => {
    const unitsFacadeStub = <any>{
      get createdId$() {
        return of([]);
      }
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
      declarations: [UnitComponent],
      providers: [{ provide: Store }, { provide: UnitsFacade, useFactory: () => unitsFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
