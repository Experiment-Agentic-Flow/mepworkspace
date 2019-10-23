import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UnitsComponent } from './units.component';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { StoreModule, Store } from '@ngrx/store';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';

xdescribe('UnitsComponent', () => {
  let component: UnitsComponent;
  let fixture: ComponentFixture<UnitsComponent>;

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
      declarations: [UnitsComponent],
      providers: [{ provide: Store }, { provide: UnitsFacade, useFactory: () => unitsFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
