import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GroupedCablesComponent } from './grouped-cables.component';

describe('GroupedCablesComponent', () => {
  let component: GroupedCablesComponent;
  let fixture: ComponentFixture<GroupedCablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupedCablesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GroupedCablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
