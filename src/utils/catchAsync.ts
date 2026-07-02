import { Request, Response, NextFunction, RequestHandler } from 'express';

// Wraps an async controller function so that any rejected promise
// (thrown error) is automatically passed to next(), which forwards it
// to our centralized error-handling middleware instead of crashing
// the app or requiring try/catch in every single controller.
export const catchAsync = (fn: RequestHandler): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
