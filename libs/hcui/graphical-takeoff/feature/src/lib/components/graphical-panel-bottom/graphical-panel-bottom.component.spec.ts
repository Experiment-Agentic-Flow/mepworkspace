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
      get contentProviders$() { return of([{}]) }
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

  it('should add content search configuration for all content providers', () => {
    const stateService: StateService = TestBed.inject(StateService);
    spyOnProperty(stateService, 'contentProviders$').and.returnValue(of(<any>[
      { id: '1', contentSearchConfig: { providerKey: 'first' } },
      { id: '2', contentSearchConfig: { providerKey: 'second' } }
    ]));

    const contentSearchService: ContentSearchService = TestBed.inject(ContentSearchService);
    const addContentProviderSpy = spyOn(contentSearchService, 'addContentProvider').and.callFake(() => { });

    fixture = TestBed.createComponent(GraphicalPanelBottomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(addContentProviderSpy.calls.allArgs()).toEqual([
      <any>[{ providerKey: 'first' }], 
      <any>[{ providerKey: 'second' }]
    ]);
  });
});
