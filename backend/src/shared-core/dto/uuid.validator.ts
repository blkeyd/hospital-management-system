// Matches NestJS ParseUUIDPipe's permissive pattern, so body fields and
// route params accept the same values.
export const UUID_PATTERN =
  /^[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/i;