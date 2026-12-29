export default class UnauthorizedError extends Error {
  readonly statusCode = 401;
}
