import { z } from 'zod';
import { Recipient, ALLOWED_TEMPLATES } from '../models/Recipient.js';
import { getOrCreateGreetingConfig } from '../models/GreetingConfig.js';
import {
  parseRecipientSpreadsheet,
  buildTemplateCsv,
  buildTemplateXlsx
} from '../utils/csvExcel.js';
import { generateUniqueSlug } from '../utils/slug.js';
import { env } from '../config/env.js';

function makeDuplicateKey(fullName, organisation) {
  return `${String(fullName || '').toLowerCase().trim()}::${String(organisation || '').toLowerCase().trim()}`;
}

export function downloadTemplate(req, res) {
  const format = String(req.query.format || 'xlsx').toLowerCase();
  if (format === 'csv') {
    const buffer = buildTemplateCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="newspercent-recipients-template.csv"');
    return res.send(buffer);
  }

  const buffer = buildTemplateXlsx();
  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader(
    'Content-Disposition',
    'attachment; filename="newspercent-recipients-template.xlsx"'
  );
  return res.send(buffer);
}

/**
 * Validates and previews uploaded CSV/Excel file without writing to MongoDB.
 */
export async function previewImport(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'Please upload a CSV or Excel file.' });
    }

    let parsedRows;
    try {
      parsedRows = parseRecipientSpreadsheet(req.file.buffer);
    } catch (parseErr) {
      return res.status(400).json({ error: parseErr.message });
    }

    if (!parsedRows.length) {
      return res.status(400).json({ error: 'No recipient rows found in the uploaded file.' });
    }

    if (parsedRows.length > 1000) {
      return res.status(400).json({
        error: 'Please upload at most 1,000 recipients per batch.'
      });
    }

    const existingDocs = await Recipient.find({}, { fullName: 1, organisation: 1 }).lean();
    const existingKeys = new Set(existingDocs.map((d) => makeDuplicateKey(d.fullName, d.organisation)));
    const seenInFile = new Set();

    const preview = parsedRows.map((row) => {
      const errors = [];
      let status = 'valid';

      if (!row.fullName) {
        errors.push('Full Name is mandatory.');
        status = 'invalid';
      } else if (row.fullName.length > 120) {
        errors.push('Full Name exceeds 120 characters.');
        status = 'invalid';
      }

      if (row.designation.length > 120) {
        errors.push('Designation exceeds 120 characters.');
        status = 'invalid';
      }

      if (row.organisation.length > 160) {
        errors.push('Organisation exceeds 160 characters.');
        status = 'invalid';
      }

      if (row.message.length > 2000) {
        errors.push('Personalised Message exceeds 2,000 characters.');
        status = 'invalid';
      }

      const key = makeDuplicateKey(row.fullName, row.organisation);
      if (status === 'valid') {
        if (existingKeys.has(key)) {
          status = 'duplicate_db';
          errors.push('Already exists in the database.');
        } else if (seenInFile.has(key)) {
          status = 'duplicate_file';
          errors.push('Duplicate entry in this uploaded file.');
        } else {
          seenInFile.add(key);
        }
      }

      return {
        rowNumber: row.rowNumber,
        fullName: row.fullName,
        designation: row.designation,
        organisation: row.organisation,
        message: row.message,
        status,
        errors
      };
    });

    const summary = {
      totalRows: preview.length,
      valid: preview.filter((r) => r.status === 'valid').length,
      duplicatesInDb: preview.filter((r) => r.status === 'duplicate_db').length,
      duplicatesInFile: preview.filter((r) => r.status === 'duplicate_file').length,
      invalid: preview.filter((r) => r.status === 'invalid').length
    };

    return res.json({ summary, rows: preview });
  } catch (err) {
    next(err);
  }
}

const confirmSchema = z.object({
  templateId: z.enum(ALLOWED_TEMPLATES).optional(),
  skipDuplicates: z.boolean().optional().default(true),
  rows: z
    .array(
      z.object({
        fullName: z.string().trim().min(1).max(120),
        designation: z.string().trim().max(120).optional().default(''),
        organisation: z.string().trim().max(160).optional().default(''),
        message: z.string().trim().max(2000).optional().default('')
      })
    )
    .min(1, 'No valid rows selected for import.')
    .max(1000, 'Maximum 1,000 rows per import batch.')
});

export async function confirmImport(req, res, next) {
  try {
    const parsed = confirmSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid import payload.' });
    }

    const config = await getOrCreateGreetingConfig();
    const chosenTemplate = parsed.data.templateId || config.defaultTemplateId || 'editorial-ivory';

    const existingDocs = await Recipient.find({}, { fullName: 1, organisation: 1 }).lean();
    const existingKeys = new Set(existingDocs.map((d) => makeDuplicateKey(d.fullName, d.organisation)));
    const seenKeys = new Set();

    const created = [];
    const skipped = [];

    for (const row of parsed.data.rows) {
      const key = makeDuplicateKey(row.fullName, row.organisation);
      if (parsed.data.skipDuplicates && (existingKeys.has(key) || seenKeys.has(key))) {
        skipped.push({ fullName: row.fullName, reason: 'Duplicate recipient skipped.' });
        continue;
      }
      seenKeys.add(key);

      const slug = await generateUniqueSlug(Recipient, row.fullName);
      const doc = await Recipient.create({
        fullName: row.fullName,
        designation: row.designation,
        organisation: row.organisation,
        message: row.message,
        slug,
        templateId: chosenTemplate,
        status: 'active'
      });

      created.push({
        id: doc._id.toString(),
        fullName: doc.fullName,
        designation: doc.designation,
        organisation: doc.organisation,
        slug: doc.slug,
        greetingUrl: `${env.publicSiteUrl}/greetings/${doc.slug}`
      });
    }

    return res.status(201).json({
      importedCount: created.length,
      skippedCount: skipped.length,
      created,
      skipped
    });
  } catch (err) {
    next(err);
  }
}
