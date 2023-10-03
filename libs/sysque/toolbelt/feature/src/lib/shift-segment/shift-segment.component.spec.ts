import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ShiftSegmentComponent } from './shift-segment.component';
import {  DxButtonModule } from 'devextreme-angular';
import { Store } from '@ngrx/store';
import { ToolBeltState } from '../+state/tool-belt.reducer';
import { provideMockStore } from '@ngrx/store/testing';
const initialState = {
  toolItemGroups: [],
};
describe('ShiftSegmentComponent', () => {
  let component: ShiftSegmentComponent;
  let fixture: ComponentFixture<ShiftSegmentComponent>;
  let store: Store<ToolBeltState>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShiftSegmentComponent],
      imports: [DxButtonModule],
      providers: [
        provideMockStore({
          initialState,
        }),
      ],
    }).compileComponents();

  });

  
  beforeEach(() => {
    store = TestBed.inject(Store);
    fixture = TestBed.createComponent(ShiftSegmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.only('should emit', () => {
    const spy = jest.spyOn(component.emitShiftValue, "emit")
    const shift =  {toLeft: true ,toRight: false,toLeftEnd: false, toRightEnd: false}
    component.emitShiftCommand(shift)
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
