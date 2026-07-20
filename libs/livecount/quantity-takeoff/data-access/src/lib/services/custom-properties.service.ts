import { inject, Injectable } from '@angular/core';
import { Observable, from, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { PsetServiceClient } from './pset-service.client';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ElementCustomPropertyValues, PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { ServiceError, PSetResponse, ServiceResponse, ListPSetsResponse } from 'trimble-connect-sdk';

@Injectable({
  providedIn: 'root',
})
export class CustomPropertiesService {
  /** Sentinel i18n key used to store custom property activation dates in the PSet definition. */
  private readonly ACTIVATED_DATE_I18N_KEY = '___custom_properties_activated_date____' as const;

  private readonly psetServiceClient = inject(PsetServiceClient);
  private readonly projectsApi = inject(ProjectsApi);
  private readonly estimatesApi = inject(EstimatesApi);

  loadCustomProperties(): Observable<{ customProperties: PsetDefinition[]; isStorageCreated: boolean }> {
    // selectedProject is guaranteed non-null here: loadCustomProperties is only dispatched
    // once a project has been selected (route guards ensure a project is selected before
    // this is invoked).
    const selectedProject = this.projectsApi.selectedProject();
    const selectedEstimateId = this.estimatesApi.selectedEstimateId();

    const libId = `lib:${selectedProject.id}`;
    const defId = `def:${selectedEstimateId}`;

    return from(this.psetServiceClient.getDefinition(libId, defId)).pipe(
      map((response) => ({
        customProperties: this.mapDefinitionToCustomProperties(response.data),
        isStorageCreated: true,
      })),
      catchError((error: ServiceError) => {
        if (error?.response?.status === 404) {
          return of({ customProperties: [], isStorageCreated: false });
        }
        throw error;
      })
    );
  }

  private mapDefinitionToCustomProperties(definition: any): PsetDefinition[] {
    const schema = definition.schema;
    const i18n = definition.i18n;

    if (!schema?.props) {
      return [];
    }

    const enUsTranslations: Record<string, string> = i18n?.['en-US']?.props ?? {};
    const activatedDates: Record<string, string> = i18n?.[this.ACTIVATED_DATE_I18N_KEY]?.props ?? {};

    return Object.entries(schema.props).map(([propertyId, propertyDef]: [string, any]) => ({
      id: propertyId,
      propertyName: enUsTranslations[propertyId] ?? propertyId,
      pSetName: '',
      propertyType: this.mapSchemaTypeToPropertyType(propertyDef?.type),
      activatedDate: activatedDates[propertyId] ?? undefined,
    }));
  }

  private mapSchemaTypeToPropertyType(schemaType: string): PropertyType {
    switch (schemaType) {
      case 'number':
        return PropertyType.Count;
      case 'lengthMeasure':
        return PropertyType.LengthMeasure;
      case 'areaMeasure':
        return PropertyType.AreaMeasure;
      case 'volumeMeasure':
        return PropertyType.VolumeMeasure;
      case 'string':
        return PropertyType.StringValue;
      default:
        return PropertyType.StringValue;
    }
  }

  saveCustomProperties(customProperties: PsetDefinition[], isStorageCreated: boolean): Observable<PsetDefinition[]> {
    // selectedProject is guaranteed non-null here: saveCustomProperties is only dispatched
    // once a project has been selected (route guards ensure a project is selected before
    // this is invoked), so the project signal is always populated at this point.
    const selectedProject = this.projectsApi.selectedProject();
    const selectedEstimate = this.estimatesApi.selectedEstimate();
    const selectedEstimateId = this.estimatesApi.selectedEstimateId();

    const libId = `lib:${selectedProject.id}`;
    const defId = `def:${selectedEstimateId}`;
    const projectName = selectedProject.name;
    const estimateName = selectedEstimate?.name ?? '';

    const { schema, i18n } = this.buildDefinitionPayload(customProperties);

    if (isStorageCreated) {
      return from(this.psetServiceClient.updateDefinition(libId, defId, { schema, i18n })).pipe(
        map(() => customProperties)
      );
    }

    // Storage doesn't exist yet: create library then definition
    return from(
      this.psetServiceClient.createLibrary({
        id: libId,
        name: `${projectName} Custom Properties Library`,
        description: `Library for storing livecount custom properties for jobs under ${projectName}`,
        policy: {
          id: `${libId}_policy`,
          version: '2020-04-06',
          statements: [
            {
              id: 'admin',
              effect: 'Allow',
              resource: '*',
              action: '*',
              principal: { any: [`project:${selectedProject.id}`] },
            },
          ],
        },
      })
    ).pipe(
      catchError((error: ServiceError) => {
        // Library already exists — treat as success and proceed to create definition
        if (error?.response?.status === 409) {
          return of(null);
        }
        throw error;
      }),
      switchMap(() =>
        from(
          this.psetServiceClient.createDefinition(libId, {
            id: defId,
            name: `${estimateName} Custom Properties`,
            description: `List of custom properties for Livecount job ${estimateName}`,
            schema,
            i18n,
          })
        )
      ),
      map(() => customProperties)
    );
  }

  private buildDefinitionPayload(customProperties: PsetDefinition[]): { schema: object; i18n: object } {
    const schemaProps: Record<string, { type: string }> = {};
    const enUsTranslations: Record<string, string> = {};
    const activatedDatesProps: Record<string, string> = {};

    for (const cp of customProperties) {
      schemaProps[cp.id!] = { type: this.mapPropertyTypeToSchemaType(cp.propertyType) };
      enUsTranslations[cp.id!] = cp.propertyName;
      if (cp.activatedDate) {
        activatedDatesProps[cp.id!] =
          typeof cp.activatedDate === 'string' ? cp.activatedDate : (cp.activatedDate as Date).toISOString();
      }
    }

    return {
      schema: { props: schemaProps },
      i18n: {
        'en-US': { props: enUsTranslations },
        [this.ACTIVATED_DATE_I18N_KEY]: { props: activatedDatesProps },
      },
    };
  }

  private mapPropertyTypeToSchemaType(propertyType: PropertyType): string {
    switch (propertyType) {
      case PropertyType.Count:
        return 'number';
      case PropertyType.LengthMeasure:
        return 'lengthMeasure';
      case PropertyType.AreaMeasure:
        return 'areaMeasure';
      case PropertyType.VolumeMeasure:
        return 'volumeMeasure';
      default:
        return 'string';
    }
  }

  getAllCustomPropertyValuesByEstimate(): Observable<ElementCustomPropertyValues[]> {
    const selectedProject = this.projectsApi.selectedProject();
    const selectedEstimateId = this.estimatesApi.selectedEstimateId();

    const libId = `lib:${selectedProject.id}`;
    const defId = `def:${selectedEstimateId}`;

    return from(this.fetchAllPSetsByDefinition(libId, defId)).pipe(
      map((psetResponses) => this.mapPSetResponsesToElementValues(psetResponses)),
      catchError((error: ServiceError) => {
        if (error?.response?.status === 404) {
          return of([]);
        }
        throw error;
      })
    );
  }

  private async fetchAllPSetsByDefinition(libId: string, defId: string): Promise<PSetResponse[]> {
    const allItems: PSetResponse[] = [];

    let response: ServiceResponse<ListPSetsResponse> = await this.psetServiceClient.listPSetsByDefinition(libId, defId);
    allItems.push(...(response.data.items ?? []));

    while (response.hasNextPage()) {
      response = await response.nextPage();
      allItems.push(...(response.data.items ?? []));
    }

    return allItems;
  }

  private mapPSetResponsesToElementValues(psetResponses: PSetResponse[]): ElementCustomPropertyValues[] {
    return psetResponses.map((pset) => ({
      elementId: this.extractElementIdFromLink(pset.link),
      propertyValues: (pset.props ?? {}) as Record<string, string | number>,
    }));
  }

  private extractElementIdFromLink(link: string): string {
    // Link format: frn:object:<id>
    const prefix = 'frn:object:';
    if (link.startsWith(prefix)) {
      return link.slice(prefix.length);
    }
    return link;
  }

  patchCustomPropertyData(
    elementId: string,
    propertyId: string,
    propertyValue: string | number | null
  ): Observable<boolean> {
    const selectedProject = this.projectsApi.selectedProject();
    const selectedEstimateId = this.estimatesApi.selectedEstimateId();

    const libId = `lib:${selectedProject.id}`;
    const defId = `def:${selectedEstimateId}`;
    const link = `frn:object:${elementId}`;

    return from(this.psetServiceClient.getPSet(link, libId, defId)).pipe(
      switchMap((response) => {
        const existingProps = (response.data.props ?? {}) as Record<string, string | number>;
        const updatedProps = { ...existingProps };

        if (propertyValue === null) {
          // Remove the property entirely rather than persisting a null value
          delete updatedProps[propertyId];
        } else {
          updatedProps[propertyId] = propertyValue;
        }

        return from(
          this.psetServiceClient.updatePSet(link, libId, defId, {
            v: response.data.v,
            props: updatedProps,
            // NOTE: Previously included `schemaV: response.data.schemaV`, but removed due to stale schema version causing aggregation errors.
            // Server uses current schema, client should not send schemaV.
          })
        );
      }),
      map(() => true),
      catchError((error: ServiceError) => {
        if (error?.response?.status === 404) {
          // PSet doesn't exist yet. If the value is null there's nothing to remove, so skip
          // creating a PSet just to hold an empty property set.
          if (propertyValue === null) {
            return of(true);
          }

          // Otherwise create it with updatePSet (upsert behavior)
          return from(
            this.psetServiceClient.updatePSet(link, libId, defId, {
              props: { [propertyId]: propertyValue },
            })
          ).pipe(map(() => true));
        }
        throw error;
      })
    );
  }
}
