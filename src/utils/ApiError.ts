// A custom error class so we can attach an HTTP status code to any error
// we throw, and easily tell "expected" errors (like validation) apart
// from unexpected bugs in the centralized error handler.
export class ApiError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    // Maintains proper stack trace
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
