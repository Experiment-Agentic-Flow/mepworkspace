import { TestBed } from '@angular/core/testing';
import { take } from 'rxjs/operators';
import { of, BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ItemLibrarySearchService } from './item-library-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { ItemLibrarySearchResultsViewModel } from '../models/item-library-search-results-view.model';

const config: MyContentDataAccessConfig = <any>{};


describe('ItemLibrarySearchService', () => {
  beforeEach(() => {

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ItemLibrarySearchService,
        { provide: MyContentDataAccessConfig, useFactory: () => config },

      ]
    })
  });

  it('should be created', () => {
    const subject = TestBed.inject(ItemLibrarySearchService);
    expect(subject).toBeTruthy();
  });

  describe('search', () => {
    it('should return items from the item library API matching the provided search term and folderId', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemLibraryURI = 'https://dev-itemLibraryserviceTest/part';      


      let searchData: any;
      const searchWords = "search words to use";
      subject.search(searchWords,"123456").subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            description: "test"
          },
          {
            description: "test2"
          }
        ];

      const testRequest = httpTestingController.expectOne(`${config.itemLibraryURI}/parts/search%20words%20to%20use/123456`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          description: "test"
        },
        {
          description: "test2"
        }
      ]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual('https://dev-itemLibraryserviceTest/part/parts/search%20words%20to%20use/123456');

    });

    it('should encode the url string to allow for forward and backslashes in the search term', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemLibraryURI = 'https://dev-itemLibraryserviceTest/part';      
      
      let searchData: any;
      const searchWords = "search\\ words\\ \/to use";
      subject.search(searchWords).subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            description: "test"
          },
          {
            description: "test2"
          }
        ];

      
      const testRequest = httpTestingController.expectOne(`${config.itemLibraryURI}/parts/search%5C%20words%5C%20%2Fto%20use/%20%20`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          description: "test"
        },
        {
          description: "test2"
        }
      ]);

      expect(testRequest.request.method).toEqual('GET');     
      expect(testRequest.request.url).toEqual('https://dev-itemLibraryserviceTest/part/parts/search%5C%20words%5C%20%2Fto%20use/%20%20');

    });

    it('should set the search term to %20%20 if searchterm is falsy', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemLibraryURI = 'https://dev-itemLibraryserviceTest/part';      


      let searchData: any;
      subject.search("","123456").subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            description: "test"
          },
          {
            description: "test2"
          }
        ];

      const testRequest = httpTestingController.expectOne(`${config.itemLibraryURI}/parts/%20%20/123456`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          description: "test"
        },
        {
          description: "test2"
        }
      ]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual('https://dev-itemLibraryserviceTest/part/parts/%20%20/123456');

    });

    it('should set the currentfolderId to %20%20  if currentFolderId is falsy', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemLibraryURI = 'https://dev-itemLibraryserviceTest/part';      
      
      let searchData: any;
      const searchWords = "search\\ words\\ \/to use";
      subject.search(searchWords).subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            description: "test"
          },
          {
            description: "test2"
          }
        ];

      
      const testRequest = httpTestingController.expectOne(`${config.itemLibraryURI}/parts/search%5C%20words%5C%20%2Fto%20use/%20%20`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          description: "test"
        },
        {
          description: "test2"
        }
      ]);

      expect(testRequest.request.method).toEqual('GET');     
      expect(testRequest.request.url).toEqual('https://dev-itemLibraryserviceTest/part/parts/search%5C%20words%5C%20%2Fto%20use/%20%20');

    });
  });

  describe('getItemDetails', () => {
    it('should return an item from the item library API matching the provided id', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemLibraryURI = 'https://dev-itemLibraryserviceTest/part';      


      let searchData: any;    
      subject.getItemDetails("123456").subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            id: "123456",
            description: "test"
          },
         
        ];

      const testRequest = httpTestingController.expectOne(`${config.itemLibraryURI}/123456`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          id: "123456",
          description: "test"
        },
      ]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual('https://dev-itemLibraryserviceTest/part/123456');

    });
    it('should send a GET request to the component endpoint with No-Toast-On-Error header', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemLibraryURI = 'https://dev-itemLibraryserviceTest/part';      


      let searchData: any;    
      subject.getItemDetails("123456").subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            id: "123456",
            description: "test"
          },
         
        ];

      const testRequest = httpTestingController.expectOne(`${config.itemLibraryURI}/123456`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          id: "123456",
          description: "test"
        },
      ]);
      expect(testRequest.request.headers.get('No-Toast-On-Error')).toBeTruthy();
    });
  });

  describe('getChildFolders', () => {
    it('should return a list of folders from the item library API matching the provided parentid', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemManagerFolderURI = 'https://dev-itemLibraryserviceTest/folders';      


      let searchData: any;    
      subject.getChildFolders("123456").subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            id: "123456",
            description: "test"
          },
          
        ];

      const testRequest = httpTestingController.expectOne(`${config.itemManagerFolderURI}/childfolders/123456`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          id: "123456",
          description: "test"
        },
      ]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual('https://dev-itemLibraryserviceTest/folders/childfolders/123456');

    });

    it('should set the parentId to an empty string if parentId is falsy', () => {
      const config = TestBed.inject(MyContentDataAccessConfig);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject: any = TestBed.inject(ItemLibrarySearchService);

      config.itemManagerFolderURI = 'https://dev-itemLibraryserviceTest/folders';      


      let searchData: any;    
      subject.getChildFolders().subscribe(result => (searchData = result));
      const resultToReturn = <any> [
          {
            id: "123456",
            description: "test"
          },
          
        ];

      const testRequest = httpTestingController.expectOne(`${config.itemManagerFolderURI}/childfolders/`);
      testRequest.flush(resultToReturn);

      expect(searchData).toEqual([
        {
          id: "123456",
          description: "test"
        },
      ]);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual('https://dev-itemLibraryserviceTest/folders/childfolders/');

    });
  });
});

