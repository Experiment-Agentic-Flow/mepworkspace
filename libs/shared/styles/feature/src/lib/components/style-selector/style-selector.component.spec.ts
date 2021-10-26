import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { of } from 'rxjs';

import { StyleSelectorComponent } from './style-selector.component';

describe('StyleSelectorComponent', () => {
  let component: StyleSelectorComponent;
  let fixture: ComponentFixture<StyleSelectorComponent>;
  const stylesFacadeStub = {
    styles$: of()
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgSelectModule, FormsModule],
      declarations: [ StyleSelectorComponent ],
      providers: [
        { provide: StylesFacade, useFactory: () => stylesFacadeStub }
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StyleSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set _selectedStyle for the input selectedStyle', () => {
    component._selectedStyleId = null;
    component.selectedStyle = 'test-scale';
    fixture.detectChanges();
    expect(component._selectedStyleId).toEqual('test-scale');
  });

  it('should set _selectedStyle for the input selectedStyle is empty', () => {
    component._selectedStyleId = null;
    component.selectedStyle =  null;
    fixture.detectChanges();
    expect(component._selectedStyleId).toEqual('default');
  });


  it('onStyleSelectionChanged should emit styleSelectionChanged event', () => {
    spyOn(component.styleSelectionChanged, 'emit');
    component.onStyleSelectionChanged(<any>{id: 'style1'});
    expect(component.styleSelectionChanged.emit).toHaveBeenCalledWith('style1');
  });
});
