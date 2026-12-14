export class SourceError extends Error {
  constructor(code) { super(code); this.code=code; }
}
export function classifyHttp(status) {
  if(status===401 || status===403) return 'auth';
  if(status===429) return 'rate_limit';
  if(status===408 || status===504) return 'timeout';
  return 'offline';
}
export function failureStatus(error) {
  const allowed=['timeout','auth','rate_limit','offline','schema_error'];
  return {freshness:'stale',error_code:allowed.includes(error?.code)?error.code:'offline'};
}
