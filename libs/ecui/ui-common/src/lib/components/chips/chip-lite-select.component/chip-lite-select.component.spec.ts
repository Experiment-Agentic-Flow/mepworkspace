import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIcon, MatIconModule } from "@angular/material/icon";
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { ChipLiteSelectComponent } from './chip-lite-select.component';

describe('ChipLiteSelectComponent', () => {
  let component: ChipLiteSelectComponent;
  let fixture: ComponentFixture<ChipLiteSelectComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ChipLiteSelectComponent],
      imports: [FormsModule, MatIconModule]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();;
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ChipLiteSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("can check toggleSelect", () => {
    expect(component.isSelected).toBeFalsy();
    const spy = spyOn(component.selected, 'emit');
    component.toggleSelected();
    expect(component.isSelected).toBeTruthy();
    expect(spy).toHaveBeenCalled();
  });

});
