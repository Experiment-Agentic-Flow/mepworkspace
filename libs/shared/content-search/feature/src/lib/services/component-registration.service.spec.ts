import { TestBed } from '@angular/core/testing';
import { ComponentRegistrationService } from './component-registration.service';
import { SearchBarComponent } from '../components/default-components/search-bar/search-bar.component';
import { ContentComponentKey, ContentSearchBarComponent } from '../models/content-search-component';
import { EventEmitter } from '@angular/core';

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

    it('should check register and get component', () => {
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

        registeredComponent = subject.getRegisteredComponent('3', ContentComponentKey.searchBar);
        expect(registeredComponent).toBeUndefined();

        registeredComponent = subject.getRegisteredComponent('1', 'unknown');
        expect(registeredComponent).toBeUndefined();
    });
});
