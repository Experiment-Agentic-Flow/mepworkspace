import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  QuickcountProcessRequest,
  QuickcountProcessResult,
  QuickcountProcessResultResponse,
  QuickcountResultItem,
} from '@hcworkspace/shared/estimating/autocount/model';
import { interval, Observable } from 'rxjs';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { PatternConfig } from '../config/pattern.config';

@Injectable({
  providedIn: 'root',
})
export class QuickcountService {
  private readonly QUICKCOUNT_CONTROLLER_ROUTE = 'automatictakeoff';
  private readonly QUICKCOUNT_PROCESSING_COMPLETE_STATUS = 'COMP';
  private readonly QUICKCOUNT_PROCESSING_ABORT_STATUS = 'ABOR';

  constructor(@Inject(PatternConfig) private config: PatternConfig, private httpClient: HttpClient) {}

  /**
   * Requests to process a file
   * @param request
   * @returns
   */
  createProcessRequest(request: QuickcountProcessRequest) {
    if (!request.responseFormat) {
      request.responseFormat = 'json';
    }

    return this.httpClient.post<{ data: { id: string } }>(
      `${this.config.patternURI}/${this.QUICKCOUNT_CONTROLLER_ROUTE}/process`,
      request
    );
  }

  /**
   * Gets the results of processing a file based on the id given by {@link createProcessRequest}
   * @param id
   * @returns
   */
  getProcessResult(id: string): Observable<QuickcountProcessResult> {
    const pollingInterval = 5000; // 5 seconds

    return interval(pollingInterval).pipe(
      switchMap(() =>
        this.httpClient.get<{ data: QuickcountProcessResultResponse }>(
          `${this.config.patternURI}/${this.QUICKCOUNT_CONTROLLER_ROUTE}/result/${id}`
        )
      ),
      filter(
        (response) =>
          response.data.status === this.QUICKCOUNT_PROCESSING_COMPLETE_STATUS ||
          response.data.status === this.QUICKCOUNT_PROCESSING_ABORT_STATUS
      ),
      take(1),
      map((result) => {
        const parsedContent = JSON.parse(result?.data?.content);
        const parsedResult: QuickcountProcessResult = {
          id: result.data?.guid,
          status: result.data?.status,
          imageHeight: parsedContent?.results ? parsedContent.results[0]?.img_size?.height : undefined,
          items: parsedContent?.results
            ? parsedContent.results[0]?.items?.map((item) => {
                const parsedItem: QuickcountResultItem = {
                  boundbox: item?.bound_box,
                  description: item?.description,
                  path: item?.path,
                  id: item?.item_guid,
                };
                return parsedItem;
              })
            : undefined,
        };
        return parsedResult;
      })
    );
  }
}
