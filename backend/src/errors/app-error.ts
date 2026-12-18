/**
 * Error previsto, cuyo mensaje puede mostrarse al usuario. Los detalles técnicos van en `cause`,
 * que solo se registra en el servidor.
 */
export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'AppError';
  }
}
