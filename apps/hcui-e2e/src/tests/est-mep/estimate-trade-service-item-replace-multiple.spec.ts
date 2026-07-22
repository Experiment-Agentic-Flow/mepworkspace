/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect } from "../../fixtures/index";
import { AllEstimatesPage } from "../../pages/all-estimates.page";
import { AuditTrailGridPage } from "../../pages/audit-trail-grid.page";
import { EstimatePage } from "../../pages/estimate.page";
import { randomUUID } from "crypto";
import { AUTH_FILE } from "../../auth/constants";
import { readConnectLicenseId, readUserApplicationSettings } from "../../auth/token-helper";
import { EstimateWithTakeoffItem } from "../../apis/estimates/estimateWithTakeoffItem";

/**
 * Replace all identical Trade Service rows from audit trail in one action.
 *
 * The scenario creates multiple identical line items in the same estimate,
 * then triggers Replace from one selected row with "replace other identical"
 * enabled, and verifies all identical rows are replaced.
 */
test.describe("Audit trail - Trade Service Replace Item (Multiple identical instances)", () => {
	test.describe.configure({ timeout: 300_000 });

	let createdLineItemIds: string[] = [];
	let estimateIdForCleanup: string | undefined;

	test.beforeEach(() => {
		createdLineItemIds = [];
		estimateIdForCleanup = undefined;
	});

	test.afterEach(async ({ estimatesApi }) => {
		if (estimateIdForCleanup && createdLineItemIds.length > 0) {
			const uniqueIds = Array.from(new Set(createdLineItemIds.filter(Boolean)));
			try {
				await estimatesApi.deleteLineItems(estimateIdForCleanup, uniqueIds);
			} catch (e) {
				console.error(
					`[ReplaceItemTradeServiceItemMultiple] Failed to delete line item(s) ${uniqueIds.join(", ")} ` +
						`from estimate ${estimateIdForCleanup}: ${
							e instanceof Error ? e.message : String(e)
						}`
				);
			}
		}

		createdLineItemIds = [];
		estimateIdForCleanup = undefined;
	});

	test("take off identical Trade Service items, replace one with 'replace identical' checked, and verify all are replaced", async ({
		page,
		request,
		envConfig,
		sharedTakeoffEstimate,
		estimatesApi,
	}) => {
		const searchTerm = "TP7102";
		const replaceSearchTerm = "TP7152";
		const count = 5;

		const licenseId = readConnectLicenseId(AUTH_FILE);
		const { industry, region, tenant } = readUserApplicationSettings(AUTH_FILE);
		const customerForestId = `MepWbsCustomerForest_${tenant}_${envConfig.environment}`;

		const estimateWithItemHelper = new EstimateWithTakeoffItem(
			request,
			estimatesApi.token,
			envConfig.estimatesApiBaseUrl ?? envConfig.projectsApiBaseUrl ?? envConfig.baseUrl,
			envConfig.topazComponentDiscoveryBaseUrl ?? envConfig.baseUrl
		);

		const created = await estimateWithItemHelper.createEstimateWithTradeServiceItem(
			`Estimate-${randomUUID()}`,
			sharedTakeoffEstimate.projectId,
			sharedTakeoffEstimate.projectName,
			licenseId,
			customerForestId,
			industry,
			region,
			searchTerm,
			count
		);

		estimateIdForCleanup = created.estimate.id;
		const originalItemDescription = created.lineItem.itemDescription ?? "";
		createdLineItemIds = created.lineItems.map((lineItem) => lineItem.id);
		const expectedReplaceCount = created.lineItems.length;

		expect(originalItemDescription).toBeTruthy();

		const allEstimatesPage = new AllEstimatesPage(page);
		await allEstimatesPage.goto();
		await allEstimatesPage.waitForEstimateRow(created.estimate.name);
		await allEstimatesPage.goToEstimate(created.estimate.name);

		const estimatePage = new EstimatePage(page);
		await estimatePage.waitForReady();

		const auditTrail = await estimatePage.openAuditTrailTab();

		// Verify we have the identical seed rows before running replace-all.
		await expect
			.poll(async () => {
				const items = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
				return (items as Record<string, unknown>[]).filter(
					(item) =>
						typeof item["itemDescription"] === "string" &&
						AuditTrailGridPage.normalizeCellText(String(item["itemDescription"])) ===
							AuditTrailGridPage.normalizeCellText(originalItemDescription)
				).length;
			}, { timeout: 90_000 })
			.toBe(expectedReplaceCount);

		await auditTrail.selectFirstRow();
		const replacePanel = await auditTrail.clickReplaceItem();

		await replacePanel.clickSearchTab();
		await replacePanel.ensureProvider("Trade Service");
		await replacePanel.search(replaceSearchTerm);
		await replacePanel.selectFirstResult();
		await replacePanel.verifySelectedReplacement(replaceSearchTerm);

		// Replace all identical instances from the audit trail.
		const replaceIdenticalCheckbox = page.locator("#replaceCheckbox").first();
		await expect(replaceIdenticalCheckbox).toBeVisible({ timeout: 15_000 });

		const roleCheckbox = replaceIdenticalCheckbox.locator("[role='checkbox']").first();
		let isChecked = false;
		if ((await roleCheckbox.count()) > 0) {
			isChecked = (await roleCheckbox.getAttribute("aria-checked")) === "true";
		} else {
			const className = (await replaceIdenticalCheckbox.getAttribute("class")) ?? "";
			isChecked = className.includes("dx-checkbox-checked");
		}

		if (!isChecked) {
			await replaceIdenticalCheckbox.click();
		}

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
				`[ReplaceItemTradeServiceItemMultiple] POST /estimatelineitem/v1/.../components/replace ` +
					`returned ${replaceResponse.status()} ${replaceResponse.statusText()} — ${body}`
			);
		}

		let rawPayload: Record<string, unknown> | undefined;
		try {
			rawPayload = replaceResponse.request().postDataJSON() as Record<string, unknown>;
		} catch (e) {
			throw new Error(
				`[ReplaceItemTradeServiceItemMultiple] Could not parse replace request body as JSON: ${
					e instanceof Error ? e.message : String(e)
				}`
			);
		}
		expect(rawPayload, "Replace request must carry a JSON body with a replacementComponent field").toBeTruthy();
		const replacementComponent = rawPayload?.["replacementComponent"];
		expect(replacementComponent,"replacementComponent must be present in the replace request payload").toBeTruthy();
		expect(rawPayload?.["isReplaceAllInstances"]).toBe(true);

		const rc = replacementComponent as Record<string, unknown>;

		await expect(replacePanel.openPanel).toBeHidden({ timeout: 15_000 });

		const normalizedReplacementDescription = AuditTrailGridPage.normalizeCellText(
			String(rc["itemDescription"])
		);
		const normalizedOriginalDescription = AuditTrailGridPage.normalizeCellText(originalItemDescription);

		// UI-level verification: the audit-trail grid should now render the
		// replacement row(s) and no longer render the original description.
		await expect
			.poll(async () => auditTrail.rowByDescription(String(rc["itemDescription"])).count(), {
				timeout: 30_000,
			})
			.toBe(expectedReplaceCount);
		await expect
			.poll(async () => auditTrail.rowByDescription(originalItemDescription).count(), {
				timeout: 30_000,
			})
			.toBe(0);

		await expect
			.poll(async () => {
				const items = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
				const rows = items as Record<string, unknown>[];

				const replacedRows = rows.filter((item) => {
					if (typeof item["itemDescription"] !== "string") return false;
					return (
						AuditTrailGridPage.normalizeCellText(String(item["itemDescription"])) ===
						normalizedReplacementDescription
					);
				});

				const oldRows = rows.filter((item) => {
					if (typeof item["itemDescription"] !== "string") return false;
					return (
						AuditTrailGridPage.normalizeCellText(String(item["itemDescription"])) ===
						normalizedOriginalDescription
					);
				});

				return {
					replacedCount: replacedRows.length,
					oldCount: oldRows.length,
					allReplacedAreCountBased: replacedRows.every(
						(r) =>
							typeof r["measureType"] === "string" &&
							AuditTrailGridPage.normalizeCellText(String(r["measureType"]))
								.toLowerCase()
								.includes("count")
					),
					allReplacedHaveExpectedCount: replacedRows.every((r) => Number(r["quantity"]) === count),
				};
			}, { timeout: 30_000 })
			.toEqual({
				replacedCount: expectedReplaceCount,
				oldCount: 0,
				allReplacedAreCountBased: true,
				allReplacedHaveExpectedCount: true,
			});

		// Resolve replacement line-item ids for cleanup.
		try {
			const items = await estimatesApi.getAuditTrailItems(estimateIdForCleanup!);
			const rows = items as Record<string, unknown>[];
			createdLineItemIds = rows
				.filter((item) => {
					if (typeof item["itemDescription"] !== "string") return false;
					return (
						AuditTrailGridPage.normalizeCellText(String(item["itemDescription"])) ===
						normalizedReplacementDescription
					);
				})
				.map((item) => item["id"])
				.filter((id): id is string => typeof id === "string" && id.length > 0);
		} catch (e) {
			console.warn(
				`[ReplaceItemTradeServiceItemMultiple] Failed to resolve replacement ids from audit-trail: ${
					e instanceof Error ? e.message : String(e)
				}. Cleanup will attempt deleting originally created ids.`
			);
		}
	});
});
