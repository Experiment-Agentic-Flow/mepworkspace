import { ComponentFixture, TestBed } from '@angular/core/testing';
import {FormsModule} from '@angular/forms';
import {StylesFacade} from '@hcworkspace/shared/styles/data-access';
import {NgSelectModule} from '@ng-select/ng-select';
import {of} from 'rxjs/internal/observable/of';

import { StyleSelectorComponent } from './style-selector.component';

describe('StyleSelectorComponent', () => {
  let component: StyleSelectorComponent;
  let fixture: ComponentFixture<StyleSelectorComponent>;

  beforeEach(async () => {
    const styleFacadeStub = {
      selectedStyleId$: of(),
      setSelectedStyle(styleId){}
    };
    await TestBed.configureTestingModule({
      imports: [NgSelectModule, FormsModule],
      declarations: [ StyleSelectorComponent ],
      providers:[
        { provide: StylesFacade, useFactory: () => styleFacadeStub}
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

  it('should set the selected style when the selectedStyleId$ emits a value', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    stylesFacade.selectedStyleId$ = of('style1');
    component._selectedStyleId = '';
    component.ngOnInit();
    fixture.detectChanges();
    expect(component._selectedStyleId).toEqual('style1');
  })
  it('onStyleSelectionChanged should call stylesFacade setSelectedStyle method', () => {
    const stylesFacade = TestBed.inject(StylesFacade);
    spyOn(stylesFacade, 'setSelectedStyle');
    component.onStyleSelectionChanged(<any>{id: 'style1'});
    expect(stylesFacade.setSelectedStyle).toHaveBeenCalledWith('style1');
  });
});
