
export interface ErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: ErrorDetail[];
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorBody;
  meta: {
    requestId: string;
  };
}

export interface NormalizedError {
  statusCode: number;
  code: string;
  message: string;
  details: ErrorDetail[] | undefined;
}
