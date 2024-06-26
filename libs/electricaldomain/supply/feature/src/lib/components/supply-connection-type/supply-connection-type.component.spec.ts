import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupplyConnectionTypeComponent } from './supply-connection-type.component';

describe('SupplyConnectionTypeComponent', () => {
  let component: SupplyConnectionTypeComponent;
  let fixture: ComponentFixture<SupplyConnectionTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SupplyConnectionTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SupplyConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
