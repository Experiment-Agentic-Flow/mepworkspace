import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableOcpdComponent } from './cable-ocpd.component';

describe('CableOcpdComponent', () => {
  let component: CableOcpdComponent;
  let fixture: ComponentFixture<CableOcpdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableOcpdComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableOcpdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
