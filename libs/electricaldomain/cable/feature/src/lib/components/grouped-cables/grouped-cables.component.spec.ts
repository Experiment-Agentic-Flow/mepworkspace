import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GroupedCablesComponent } from './grouped-cables.component';
import { provideMockStore } from '@ngrx/store/testing';
import { CableFacade } from '@hcworkspace/electricaldomain/cable/data-access';

describe('GroupedCablesComponent', () => {
  let component: GroupedCablesComponent;
  let fixture: ComponentFixture<GroupedCablesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GroupedCablesComponent],
      providers:[provideMockStore({}), CableFacade]
    }).compileComponents();

    fixture = TestBed.createComponent(GroupedCablesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
