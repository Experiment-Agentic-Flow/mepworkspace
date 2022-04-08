import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MockComponent } from 'ng-mocks';
import { BomGridComponent } from '../../../components/bom-grid/bom-grid.component';
import { BomComponent } from './bom.component';

describe('BomComponent', () => {
  let component: BomComponent;
  let fixture: ComponentFixture<BomComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BomComponent, MockComponent(BomGridComponent)]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
