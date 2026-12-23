import type { ZodError } from 'zod';

export function getFieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : 'form';
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }

  return fields;
}
