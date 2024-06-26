import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableConnectionTypeComponent } from './cable-connection-type.component';

describe('CableConnectionTypeComponent', () => {
  let component: CableConnectionTypeComponent;
  let fixture: ComponentFixture<CableConnectionTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableConnectionTypeComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableConnectionTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
