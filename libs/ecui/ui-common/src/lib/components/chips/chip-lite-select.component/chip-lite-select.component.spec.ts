import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { ChipLiteSelectComponent } from './chip-lite-select.component';

describe('ChipLiteSelectComponent', () => {
  let component: ChipLiteSelectComponent;
  let fixture: ComponentFixture<ChipLiteSelectComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [ChipLiteSelectComponent],
      imports: [FormsModule]
    }).compileComponents();;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipLiteSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("can check toggleSelect", () => {
    expect(component.isSelected).toBeFalsy();
    const spy = jest.spyOn(component.selected, 'emit');
    component.toggleSelected();
    expect(component.isSelected).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });

});
