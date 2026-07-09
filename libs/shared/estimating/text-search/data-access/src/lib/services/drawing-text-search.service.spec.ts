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

		it('should return empty array when 200 response has empty body', (done) => {
			service.searchDrawing('drawing-file-key', 'nonexistent').subscribe((result) => {
				expect(result).toEqual([]);
				done();
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=nonexistent`);
			req.flush([]);
		});

		it('should throw DRAWING_TEXT_NOT_INDEXED error when 204 response is received', (done) => {
			service.searchDrawing('drawing-file-key', 'pipe').subscribe({
				error: (error) => {
					expect(error.status).toBe(204);
					expect(error.error.errorCode).toBe('DRAWING_TEXT_NOT_INDEXED');
					done();
				},
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`);
			req.flush(null, { status: 204, statusText: 'No Content' });
		});

		it('should throw TEXT_NOT_READY error when 202 response is received', (done) => {
			service.searchDrawing('drawing-file-key', 'pipe').subscribe({
				error: (error) => {
					expect(error.status).toBe(202);
					expect(error.error.errorCode).toBe('TEXT_NOT_READY');
					done();
				},
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/bounding-boxes?fileKey=drawing-file-key&query=pipe`);
			req.flush(null, { status: 202, statusText: 'Accepted' });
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

	describe('triggerTextExtraction', () => {
		it('should POST to extraction endpoint with correct body', (done) => {
			service.triggerTextExtraction('estimate-id', 'path/to/drawing.png', 'path/to/drawing.pdf').subscribe(() => {
				done();
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/extraction`);
			expect(req.request.method).toBe('POST');
			expect(req.request.body).toEqual({
				EstimateId: 'estimate-id',
				DrawingPathMaps: [
					{
						PngPath: 'path/to/drawing.png',
						PdfPath: 'path/to/drawing.pdf',
					},
				],
			});
			req.flush(null, { status: 200, statusText: 'OK' });
		});

		it('should use empty string for pdfPath when null is provided', (done) => {
			service.triggerTextExtraction('estimate-id', 'path/to/drawing.png', null).subscribe(() => {
				done();
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/extraction`);
			expect(req.request.body.DrawingPathMaps[0].PdfPath).toBe('');
			req.flush(null, { status: 200, statusText: 'OK' });
		});

		it('should succeed when 202 Accepted response is received', (done) => {
			service.triggerTextExtraction('estimate-id', 'path/to/drawing.png').subscribe(() => {
				done();
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/extraction`);
			req.flush(null, { status: 202, statusText: 'Accepted' });
		});

		it('should succeed when 409 Conflict response is received (already in progress)', (done) => {
			service.triggerTextExtraction('estimate-id', 'path/to/drawing.png').subscribe(() => {
				done();
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/extraction`);
			req.flush(null, { status: 409, statusText: 'Conflict' });
		});

		it('should throw error when other error responses are received', (done) => {
			service.triggerTextExtraction('estimate-id', 'path/to/drawing.png').subscribe({
				error: (error) => {
					expect(error.status).toBe(500);
					done();
				},
			});

			const req = httpTestingController.expectOne(`${patternBaseUri}/text-lines/extraction`);
			req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });
		});
	});
});
