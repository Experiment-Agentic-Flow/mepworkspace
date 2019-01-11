import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevExtremeModule } from 'devextreme-angular';
import { PicklistCatalogComponent } from './picklist-catalog.component';
import { FittingView } from '@hcworkspace/persist';

describe('PicklistCatalogComponent', () => {
  let component: PicklistCatalogComponent;
  let fixture: ComponentFixture<PicklistCatalogComponent>;

  let fittingsView: FittingView[];
  fittingsView = [
    {
      id: 'abc',
      fittingName: 'name',
      parts: []
    }
  ];
  

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ PicklistCatalogComponent]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistCatalogComponent);
    component = fixture.componentInstance;
    component.fittings = fittingsView;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
