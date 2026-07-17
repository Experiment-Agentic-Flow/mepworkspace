/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { test, expect, DEFAULT_TOPAZ_DISCOVERY_API_BASE_URL } from "../../fixtures/index";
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
	let projectIdForCleanup: string | undefined;

	test.beforeEach(() => {
		createdLineItemIds = [];
		estimateIdForCleanup = undefined;
		projectIdForCleanup = undefined;
	});

	test.afterEach(async ({ estimatesApi, projectsApi }) => {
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

		if (estimateIdForCleanup) {
			try {
				await estimatesApi.deleteEstimate(estimateIdForCleanup);
			} catch (e) {
				console.warn(
					`[ReplaceItemTradeServiceItemMultiple] Failed to delete estimate ${estimateIdForCleanup}: ${
						e instanceof Error ? e.message : String(e)
					}`
				);
			}
		}

		if (projectIdForCleanup) {
			try {
				await projectsApi.deleteProject(projectIdForCleanup);
			} catch (e) {
				console.warn(
					`[ReplaceItemTradeServiceItemMultiple] Failed to delete project ${projectIdForCleanup}: ${
						e instanceof Error ? e.message : String(e)
					}`
				);
			}
		}

		createdLineItemIds = [];
		estimateIdForCleanup = undefined;
		projectIdForCleanup = undefined;
	});

	test("take off identical Trade Service items, replace one with 'replace identical' checked, and verify all are replaced", async ({
		page,
		request,
		envConfig,
		estimatesApi,
		projectsApi,
	}) => {
		const searchTerm = "TP7102";
		const replaceSearchTerm = "TP7152";
		const count = 5;

		// Caller-adjustable number of identical takeoff API calls.
		const callApi = 2;

		const licenseId = readConnectLicenseId(AUTH_FILE);
		const { industry, region, tenant } = readUserApplicationSettings(AUTH_FILE);
		const customerForestId = `MepWbsCustomerForest_${tenant}_${envConfig.environment}`;
		const projectName = `E2E-Replace-Multi-${randomUUID()}`;
		const today = new Date();
		const dueDate = new Date(today);
		dueDate.setFullYear(dueDate.getFullYear() + 1);

		const createdProject = await projectsApi.createProject({
			id: null,
			name: projectName,
			description: "Created by automated e2e test — safe to delete",
			startDate: today.toISOString(),
			endDate: dueDate.toISOString(),
			licenseId,
		});
		projectIdForCleanup = createdProject.id;

		const estimateWithItemHelper = new EstimateWithTakeoffItem(
			request,
			estimatesApi.token,
			envConfig.estimatesApiBaseUrl ?? envConfig.projectsApiBaseUrl ?? envConfig.baseUrl,
			envConfig.topazComponentDiscoveryBaseUrl ??
				envConfig.topazDiscoveryApiBaseUrl ??
				DEFAULT_TOPAZ_DISCOVERY_API_BASE_URL
		);

		let estimateName = "";
		let originalItemDescription = "";
		for (let i = 0; i < callApi; i++) {
			if (i === 0) {
				const created = await estimateWithItemHelper.createEstimateWithTradeServiceItem(
					`Estimate-${randomUUID()}`,
					createdProject.id,
					projectName,
					licenseId,
					customerForestId,
					industry,
					region,
					searchTerm,
					count
				);

				estimateName = created.estimate.name;
				estimateIdForCleanup = created.estimate.id;
				originalItemDescription = created.lineItem.itemDescription ?? "";
				createdLineItemIds.push(created.lineItem.id);
			} else {
				const lineItem = await estimateWithItemHelper.takeoffTradeServiceItemIntoEstimate(
					estimateIdForCleanup!,
					searchTerm,
					count
				);
				createdLineItemIds.push(lineItem.id);
			}
		}

		expect(originalItemDescription).toBeTruthy();

		const allEstimatesPage = new AllEstimatesPage(page);
		await allEstimatesPage.goto();
		await allEstimatesPage.waitForEstimateRow(estimateName);
		await allEstimatesPage.goToEstimate(estimateName);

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
			.toBe(callApi);

		await auditTrail.selectRowByDescription(originalItemDescription);
		const replacePanel = await auditTrail.clickReplaceItem();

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

		// Replace all identical instances from the audit trail.
		await replacePanel.setReplaceIdenticalItems(true);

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

		expect(rawPayload).toBeTruthy();
		expect(rawPayload?.["isReplaceAllInstances"]).toBe(true);

		const rc = rawPayload?.["replacementComponent"] as Record<string, unknown>;
		expect(rc).toBeTruthy();
		expect(rc["itemDescription"]).toBeTruthy();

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
			.toBe(callApi);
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
				replacedCount: callApi,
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
