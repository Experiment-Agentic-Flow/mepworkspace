import { tidAccessToken } from './access';
import { lcLegacyApiUrl } from './studio-env';

export class LiveCountLegacyHttpApi {
  createJob(jobId: string, jobName: string) {
    return fetch(`${lcLegacyApiUrl()}/takeoff/job`, {
      method: 'PUT',
      body: JSON.stringify({ id: jobId, name: jobName }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  copyJob(sourceJobId: string, newName: string, includeDrawings = true, includeAnnotations = true): Promise<Response> {
    return fetch(`${lcLegacyApiUrl()}/takeoff/job/${sourceJobId}/copy`, {
      method: 'POST',
      body: JSON.stringify({
        name: newName,
        includeDrawings,
        includeTakeoffs: includeAnnotations,
      }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  getDrawingsByJobId(jobId: string) {
    return fetch(`${lcLegacyApiUrl()}/takeoff/drawing/job/${jobId}`, {
      headers: {
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }

  createPhysicalDrawing(jobId: string) {
    return fetch(`${lcLegacyApiUrl()}/takeoff/drawing`, {
      method: 'PUT',
      body: JSON.stringify({ friendlyName: 'LC Studio Physical Drawing', jobId, drawingType: 'Physical' }),
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${tidAccessToken()}`,
      },
    });
  }
}
