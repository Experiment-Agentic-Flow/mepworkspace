import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileCountResult, FileTextSearchResult } from '@hcworkspace/shared/estimating/text-search/model';
import { PATTERN_BASE_URI } from '@hcworkspace/shared/estimating/autocount/tokens';
// import { TEXT_SEARCH_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { DrawingTextSearchService } from './drawing-text-search.service';

describe('DrawingTextSearchService', () => {
	let service: DrawingTextSearchService;
	let httpTestingController: HttpTestingController;

	const patternBaseUri = 'http://pattern.service/patternservice';

	beforeEach(() => {
		TestBed.configureTestingModule({
			imports: [HttpClientTestingModule],
			providers: [DrawingTextSearchService, { provide: PATTERN_BASE_URI, useValue: patternBaseUri }],
		});

		service = TestBed.inject(DrawingTextSearchService);
		httpTestingController = TestBed.inject(HttpTestingController);
	});

	afterEach(() => {
		httpTestingController.verify();
	});

	describe('searchDrawing', () => {
		it('should call bounding-boxes endpoint with fileKey and query params', (done) => {
			const expectedResponse: FileTextSearchResult[] = [
				{
					fileKey: 'drawing-file-key',
					boundingBox: [0, 0, 10, 0, 10, 10, 0, 10],
				},
			];

			service.searchDrawing('drawing-file-key', 'pipe').subscribe((result) => {
				expect(result).toEqual(expectedResponse);
				done();
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`);
			expect(req.request.method).toBe('GET');
			req.flush(expectedResponse);
		});
	});

	describe('countAllDrawings', () => {
		it('should call counts endpoint with estimateId and query params', (done) => {
			const expectedResponse: FileCountResult[] = [{ fileKey: 'drawing-file-key', count: 3 }];

			service.countAllDrawings('estimate-id', 'duct').subscribe((result) => {
				expect(result).toEqual(expectedResponse);
				done();
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/counts?estimateId=estimate-id&query=duct`);
			expect(req.request.method).toBe('GET');
			req.flush(expectedResponse);
		});
	});
});
