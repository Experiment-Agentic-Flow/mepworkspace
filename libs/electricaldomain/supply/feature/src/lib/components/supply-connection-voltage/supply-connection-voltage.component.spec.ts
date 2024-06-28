import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyConnectionVoltageComponent } from './supply-connection-voltage.component';
import { provideMockStore } from '@ngrx/store/testing';
import { SupplyFacade } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('SupplyConnectionVoltageComponent', () => {
  let component: SupplyConnectionVoltageComponent;
  let fixture: ComponentFixture<SupplyConnectionVoltageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SupplyConnectionVoltageComponent],
      providers:[provideMockStore({}), SupplyFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyConnectionVoltageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
