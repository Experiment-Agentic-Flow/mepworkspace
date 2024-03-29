import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableConnectionComponent } from './cable-connection.component';

xdescribe('CableConnectionComponent', () => {
  let component: CableConnectionComponent;
  let fixture: ComponentFixture<CableConnectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableConnectionComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableConnectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
