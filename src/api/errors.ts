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
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return false
  }

  const record = payload as Record<string, unknown>

  return (
    typeof record.message === 'string' &&
    isValidationErrorRecord(record.errors)
  )
}

function isMessagePayload(payload: unknown): payload is { message: string } {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    !Array.isArray(payload) &&
    typeof (payload as Record<string, unknown>).message === 'string'
  )
}

function isValidationErrorRecord(value: unknown): value is Record<string, string[]> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(isStringArray)
  )
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}
