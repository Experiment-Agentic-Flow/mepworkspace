import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { BomListAllGridComponent } from '../../components/bom-list-all-grid/bom-list-all-grid.component';

import { BomListAllComponent } from './bom-list-all.component';

describe('BomListAllComponent', () => {
  let component: BomListAllComponent;
  let fixture: ComponentFixture<BomListAllComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BomListAllComponent, MockComponent(BomListAllGridComponent)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomListAllComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
