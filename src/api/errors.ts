import type { ValidationErrorResponse } from './types'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly errors: Record<string, string[]> = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function isValidationError(error: unknown): error is ApiError {
  return error instanceof ApiError && error.status === 422
}

export function normalizeApiError(status: number, payload: unknown): ApiError {
  if (isValidationPayload(payload)) {
    return new ApiError(payload.message, status, payload.errors)
  }

  if (isMessagePayload(payload)) {
    return new ApiError(payload.message, status)
  }

  return new ApiError('Request failed. Please try again.', status)
}

function isValidationPayload(payload: unknown): payload is ValidationErrorResponse {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    'message' in payload &&
    'errors' in payload
  )
}

function isMessagePayload(payload: unknown): payload is { message: string } {
  return typeof payload === 'object' && payload !== null && 'message' in payload
}
