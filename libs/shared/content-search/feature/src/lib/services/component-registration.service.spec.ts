import { TestBed } from '@angular/core/testing';
import { ComponentRegistrationService } from './component-registration.service';
import { ContentComponentKey, ContentSearchBarComponent } from '../models/content-search-component';
import { EventEmitter } from '@angular/core';
import { SearchBarComponent } from '@hcworkspace/shared/content-search/ui';

class MockSearchBarComponent implements ContentSearchBarComponent {
    searchTermChange = new EventEmitter();
}

describe('ComponentRegistrationService', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                ComponentRegistrationService
            ]
        });
    });

    it('should be created', () => {
        const subject = TestBed.get(ComponentRegistrationService);
        expect(subject).toBeTruthy();
    });

    it('should provide the correct component for the specified key', () => {
        const subject: ComponentRegistrationService = TestBed.get(ComponentRegistrationService);
        subject.registerComponent('1', ContentComponentKey.searchBar, SearchBarComponent);
        subject.registerComponent('2', ContentComponentKey.searchBar, MockSearchBarComponent);

        let registeredComponent = subject.getRegisteredComponent('1', ContentComponentKey.searchBar);
        expect(registeredComponent).toBe(SearchBarComponent);

        registeredComponent = subject.getRegisteredComponent('2', ContentComponentKey.searchBar);
        expect(registeredComponent).toBe(MockSearchBarComponent);

        subject.registerComponent('1', ContentComponentKey.searchBar, MockSearchBarComponent);

        registeredComponent = subject.getRegisteredComponent('1', ContentComponentKey.searchBar);
        expect(registeredComponent).toBe(MockSearchBarComponent);
    });

    it('should error if no component has been registered for the specified key', () => {
        const subject: ComponentRegistrationService = TestBed.get(ComponentRegistrationService);
        subject.registerComponent('1', ContentComponentKey.searchBar, SearchBarComponent);
        subject.registerComponent('2', ContentComponentKey.searchBar, MockSearchBarComponent);

        expect(() => subject.getRegisteredComponent('3', ContentComponentKey.searchBar)).toThrowError('No component has been registered for the specified key.');  
        expect(() => subject.getRegisteredComponent('1', 'unknown')).toThrowError('No component has been registered for the specified key.');
    });
});
