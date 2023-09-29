import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueSelectBoxComponent } from './sysque-select-box.component';

describe('SysqueSelectBoxComponent', () => {
  let component: SysqueSelectBoxComponent;
  let fixture: ComponentFixture<SysqueSelectBoxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueSelectBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSelectBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
