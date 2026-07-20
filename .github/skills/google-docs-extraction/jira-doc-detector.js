/**
 * Jira Google Docs/Presentations Detector and Extractor
 * Automatically detects and extracts content from Google Docs/Presentations
 * referenced in Jira ticket descriptions, comments, and attachments
 */

const { extractDocument } = require('./document-extractor');

/**
 * Regex patterns for Google Docs and Presentations URLs
 */
const GOOGLE_DOC_PATTERN = /https:\/\/docs\.google\.com\/document\/d\/([a-zA-Z0-9-_]+)/g;
const GOOGLE_PRESENTATION_PATTERN = /https:\/\/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9-_]+)/g;

/**
 * Helper function to find and map URLs from source text
 * @param {string} sourceText - Text to search for URLs
 * @param {string} sourceName - Name/description of the source
 * @param {Map} urlSources - Map to populate with URLs and their sources
 * @param {string} docType - Type suffix (e.g., 'Google Doc', 'Google Presentation')
 */
function findAndMapUrls(sourceText, sourceName, urlSources, pattern, docType) {
  if (!sourceText) return;

  const matches = sourceText.match(pattern) || [];
  matches.forEach((url) => {
    if (!urlSources.has(url)) urlSources.set(url, []);
    urlSources.get(url).push(`${sourceName} (${docType})`);
  });
}

/**
 * Detect all Google Docs/Presentations URLs in Jira ticket data
 * @param {Object} jiraIssue - Jira issue object from eTools tool
 *   Expected shape (required fields):
 *   - {string}   jiraIssue.description          - ticket description text
 *   - {Array}    jiraIssue.comments             - array of comment objects with a `.body` string
 *   - {Object}   jiraIssue.fields               - Jira fields map (attachments live at `.fields.attachment`)
 *   - {Array}    jiraIssue.fields.attachment    - attachment objects with `.filename` and `.jiraContentType`
 *   Note: This shape must match what the eTools MCP provider returns. If the provider shape
 *   changes, verify these field paths remain correct before relying on detection results.
 * @returns {Object} { urls: Array, sources: Object } deduplicated URLs with their sources
 */
function detectGoogleDocUrls(jiraIssue) {
  const urlSources = new Map(); // Track URL -> [sources]

  // 1. Search in description
  findAndMapUrls(jiraIssue.description, 'Description', urlSources, GOOGLE_DOC_PATTERN, 'Google Doc');
  findAndMapUrls(jiraIssue.description, 'Description', urlSources, GOOGLE_PRESENTATION_PATTERN, 'Google Presentation');

  // 2. Search in comments
  if (jiraIssue.comments && Array.isArray(jiraIssue.comments)) {
    jiraIssue.comments.forEach((comment, index) => {
      const commentText = comment.body || '';
      findAndMapUrls(commentText, `Comment #${index + 1}`, urlSources, GOOGLE_DOC_PATTERN, 'Google Doc');
      findAndMapUrls(
        commentText,
        `Comment #${index + 1}`,
        urlSources,
        GOOGLE_PRESENTATION_PATTERN,
        'Google Presentation'
      );
    });
  }

  // 3. Search in attachments (check attachment URLs and descriptions)
  if (jiraIssue.fields && jiraIssue.fields.attachment && Array.isArray(jiraIssue.fields.attachment)) {
    jiraIssue.fields.attachment.forEach((attachment) => {
      // Check attachment description/filename for embedded Google URLs
      const attachmentInfo = `${attachment.filename || ''} ${attachment.jiraContentType || ''}`;
      findAndMapUrls(
        attachmentInfo,
        `Attachment: ${attachment.filename}`,
        urlSources,
        GOOGLE_DOC_PATTERN,
        'Google Doc'
      );
      findAndMapUrls(
        attachmentInfo,
        `Attachment: ${attachment.filename}`,
        urlSources,
        GOOGLE_PRESENTATION_PATTERN,
        'Google Presentation'
      );
    });
  }

  // 4. Search in custom fields (if available)
  if (jiraIssue.fields) {
    Object.entries(jiraIssue.fields).forEach(([fieldKey, fieldValue]) => {
      if (typeof fieldValue === 'string') {
        findAndMapUrls(fieldValue, `Custom Field: ${fieldKey}`, urlSources, GOOGLE_DOC_PATTERN, 'Google Doc');
        findAndMapUrls(
          fieldValue,
          `Custom Field: ${fieldKey}`,
          urlSources,
          GOOGLE_PRESENTATION_PATTERN,
          'Google Presentation'
        );
      }
    });
  }

  // Convert Map to array format
  const urls = Array.from(urlSources.keys());
  const sources = {};
  urlSources.forEach((sourceList, url) => {
    sources[url] = sourceList;
  });

  return { urls, sources };
}

/**
 * Extract content from detected Google Docs/Presentations
 * @param {Object} jiraIssue - Jira issue object
 * @param {Object} env - Environment variables { TRIMBLE_CLIENT_ID, TRIMBLE_CLIENT_SECRET, TRIMBLE_OAUTH_SCOPE }
 * @returns {Promise<Object>} { success: boolean, documents: Object, errors: Array }
 */
async function extractAllDocuments(jiraIssue, env) {
  const { urls, sources } = detectGoogleDocUrls(jiraIssue);

  const result = {
    urls,
    sources,
    documents: {},
    errors: [],
    summary: {
      detected: urls.length,
      extracted: 0,
      failed: 0,
    },
  };

  // Check if environment variables are available
  if (!env.TRIMBLE_CLIENT_ID || !env.TRIMBLE_CLIENT_SECRET) {
    result.errors.push({
      type: 'CONFIG_ERROR',
      message: 'Missing OAuth environment variables: TRIMBLE_CLIENT_ID, TRIMBLE_CLIENT_SECRET',
      note: 'Google Docs extraction skipped. Configure environment variables to enable.',
    });
    return result;
  }

  // Extract documents in parallel for better performance
  await Promise.all(
    urls.map(async (url) => {
      try {
        const sourceList = sources[url] || [];
        const content = await extractDocument(url, env);

        result.documents[url] = {
          content,
          sources: sourceList,
          extractedAt: new Date().toISOString(),
          status: 'success',
        };

        result.summary.extracted++;
      } catch (error) {
        result.errors.push({
          type: 'EXTRACTION_ERROR',
          url,
          sources: sources[url] || [],
          message: error.message,
          note: 'Manual review required. Check URL accessibility and OAuth permissions.',
        });

        result.documents[url] = {
          sources: sources[url] || [],
          status: 'failed',
          error: error.message,
        };

        result.summary.failed++;
      }
    })
  );

  result.success = result.summary.failed === 0;
  return result;
}

/**
 * Format extracted documents for Requirement Brief
 * @param {Object} extractionResult - Result from extractAllDocuments()
 * @returns {string} Markdown section for Requirement Brief
 */
function formatDocumentsSection(extractionResult) {
  if (extractionResult.urls.length === 0) {
    return '';
  }

  let markdown = '## Attached Documents\n\n';

  if (extractionResult.summary.extracted > 0) {
    markdown += `✅ Successfully extracted **${extractionResult.summary.extracted}** document(s):\n\n`;

    Object.entries(extractionResult.documents).forEach(([url, docData]) => {
      if (docData.status === 'success') {
        markdown += `### Document: ${url}\n\n`;
        markdown += `**Sources:** ${docData.sources.join(', ')}\n\n`;
        markdown += `**Extracted Content:**\n\n`;
        markdown += `\`\`\`\n${docData.content.text || JSON.stringify(docData.content, null, 2)}\n\`\`\`\n\n`;
      }
    });
  }

  if (extractionResult.summary.failed > 0) {
    markdown += `⚠️ Failed to extract **${extractionResult.summary.failed}** document(s):\n\n`;

    extractionResult.errors.forEach((error) => {
      if (error.type === 'EXTRACTION_ERROR') {
        markdown += `- **${error.url}** (from: ${error.sources.join(', ')})\n`;
        markdown += `  - Error: ${error.message}\n`;
        markdown += `  - ${error.note}\n\n`;
      }
    });
  }

  if (extractionResult.errors.some((e) => e.type === 'CONFIG_ERROR')) {
    markdown += `⚠️ **Configuration Issue:**\n`;
    extractionResult.errors
      .filter((e) => e.type === 'CONFIG_ERROR')
      .forEach((error) => {
        markdown += `- ${error.message}\n`;
        markdown += `  - ${error.note}\n`;
      });
    markdown += '\n';
  }

  return markdown;
}

module.exports = {
  detectGoogleDocUrls,
  extractAllDocuments,
  formatDocumentsSection,
  GOOGLE_DOC_PATTERN,
  GOOGLE_PRESENTATION_PATTERN,
};
