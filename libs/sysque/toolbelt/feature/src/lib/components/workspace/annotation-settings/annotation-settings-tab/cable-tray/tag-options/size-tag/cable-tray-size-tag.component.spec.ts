import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTraySizeTagComponent } from './cable-tray-size-tag.component';

describe('SizeTagComponent', () => {
  let component: CableTraySizeTagComponent;
  let fixture: ComponentFixture<CableTraySizeTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTraySizeTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTraySizeTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
