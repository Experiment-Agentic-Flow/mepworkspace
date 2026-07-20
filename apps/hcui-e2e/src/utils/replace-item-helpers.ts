/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import type { Page } from "@playwright/test";
import { expect } from "../fixtures/index";
import type { ReplaceItemPanelPage } from "../pages/replace-item-panel.page";

export interface PrepareTradeServiceReplacementParams {
  readonly replacePanel: ReplaceItemPanelPage;
  readonly replaceSearchTerm: string;
}

export interface SubmitReplaceAndReadPayloadParams {
  readonly page: Page;
  readonly replacePanel: ReplaceItemPanelPage;
  readonly errorContext: string;
}

export interface SubmitReplaceAndReadPayloadResult {
  readonly rawPayload: Record<string, unknown>;
  readonly replacementComponent: Record<string, unknown>;
}

/**
 * Execute the common Replace panel search-and-select flow for Trade Service.
 */
export async function prepareTradeServiceReplacement(
  params: PrepareTradeServiceReplacementParams
): Promise<void> {
  const { replacePanel, replaceSearchTerm } = params;

  await replacePanel.clickSearchTab();
  await replacePanel.ensureProvider(replacePanel.providerDropdown, "Trade Service", {
    dropdownNotVisibleMessage:
      "Replace Item panel did not render the provider dropdown. " +
      "The search panel must be open before a replacement provider can be selected.",
    optionNotFoundMessage:
      '"Trade Service" provider option not found in the Replace panel\'s #content-sources dropdown.',
    message: 'Provider dropdown did not switch to "Trade Service".',
  });
  await replacePanel.search(replaceSearchTerm);
  await replacePanel.selectFirstResult();
  await replacePanel.verifySelectedReplacement(replaceSearchTerm);
}

/**
 * Submit Replace and return the replace request payload used by the client.
 *
 * The endpoint returns an empty body, so assertions are performed against
 * request payload and post-replace UI/backend state.
 */
export async function submitReplaceAndReadPayload(
  params: SubmitReplaceAndReadPayloadParams
): Promise<SubmitReplaceAndReadPayloadResult> {
  const { page, replacePanel, errorContext } = params;

  const replaceLineItemResponse = page.waitForResponse(
    (resp) =>
      /\/estimatelineitem\/v1\/[^/]+\/components\/replace/.test(resp.url()) &&
      resp.request().method() === "POST",
    { timeout: 60_000 }
  );

  await replacePanel.clickReplaceItem();

  const replaceResponse = await replaceLineItemResponse;
  if (!replaceResponse.ok()) {
    const body = await replaceResponse.text().catch(() => "<unreadable body>");
    throw new Error(
      `[${errorContext}] POST /estimatelineitem/v1/.../components/replace ` +
        `returned ${replaceResponse.status()} ${replaceResponse.statusText()} - ${body}`
    );
  }

  let rawPayload: Record<string, unknown> | undefined;
  try {
    rawPayload = replaceResponse.request().postDataJSON() as Record<string, unknown>;
  } catch (e) {
    throw new Error(
      `[${errorContext}] Could not parse replace request body as JSON: ${
        e instanceof Error ? e.message : String(e)
      }`
    );
  }

  expect(rawPayload, "Replace request must carry a JSON payload.").toBeTruthy();

  const replacementComponent = rawPayload?.["replacementComponent"] as
    | Record<string, unknown>
    | undefined;
  expect(
    replacementComponent,
    "replacementComponent must be present in the replace request payload"
  ).toBeTruthy();
  expect(
    replacementComponent?.["itemDescription"],
    "replacementComponent.itemDescription must be a non-empty string"
  ).toBeTruthy();

  return {
    rawPayload: rawPayload!,
    replacementComponent: replacementComponent!,
  };
}
