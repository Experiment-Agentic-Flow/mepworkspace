import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MockComponent } from 'ng-mocks';
import { MyBomsComponent } from './my-boms.component';
import { BomListGridComponent } from '../../components/bom-list-grid/bom-list-grid.component';

describe('MyBomsComponent', () => {
  let component: MyBomsComponent;
  let fixture: ComponentFixture<MyBomsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MyBomsComponent, MockComponent(BomListGridComponent)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MyBomsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
