import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GraphicalPanelBottomComponent } from './graphical-panel-bottom.component';
import { UiCommonModule } from "@hcworkspace/ui-common";
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '../../application-services/state.service';
import { of } from 'rxjs';
import { Component } from '@angular/core';

@Component({selector: 'mep-content-search', template: ''})
class MockContentSearchComponent{
}

describe('GraphicalPanelBottomComponent', () => {
  let component: GraphicalPanelBottomComponent;
  let fixture: ComponentFixture<GraphicalPanelBottomComponent>;

  beforeEach(async(() => {
    const contentSearchServiceStub = {
      options: {
        persistSearchState: false
      },
      addContentProvider() {}
    };

    const stateServiceStub = <any>{
      contentProviders$: of([{}])
    }

    TestBed.configureTestingModule({
      imports: [UiCommonModule],
      declarations: [ GraphicalPanelBottomComponent, MockContentSearchComponent ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GraphicalPanelBottomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit true when closePanel is called', () => {
    spyOn(component.close, 'emit');

    component.closePanel();

    expect(component.close.emit).toHaveBeenCalledWith(true);
  });

  it('should set isPanelOpen to false when closePanel is called', () => {
    expect(component.isPanelOpen).toBe(true);

    component.closePanel();

    expect(component.isPanelOpen).toBe(false);
  });
});
