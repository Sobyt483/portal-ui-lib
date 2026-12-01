import { Injectable, inject } from '@angular/core';
import { LuigiCoreService } from '@openmfp/portal-ui-lib';

const FORBIDDEN_ERROR_CODE = 403;

@Injectable({ providedIn: 'root' })
export class ErrorHandlerService {
  private luigiCoreService = inject(LuigiCoreService);

  handleError(error: any, msg?: string) {
    const message =
      error?.message || error?.errors?.map((e: any) => e.message).join('\n');
    this.luigiCoreService.showAlert({
      text:
        [msg, message].filter(Boolean).join('\n') ||
        'An unknown error occurred',
      type: 'error',
    });
    console.error(error);
  }

  errorCode(error: any): number {
    if (this.isUnauthorizedAccess(error)) {
      return FORBIDDEN_ERROR_CODE;
    }

    return (
      [
        error?.statusCode,
        error?.status,
        error?.networkError?.statusCode,
        error?.networkError?.status,
        error?.response?.status,
      ].find(Boolean) ?? 500
    );
  }

  navigateToErrorPageIfForbidden(code: number | undefined): boolean {
    if (code !== FORBIDDEN_ERROR_CODE) {
      return false;
    }

    this.luigiCoreService
      .navigation()
      .withOptions({ preventHistoryEntry: true })
      .navigate(`/error/${code}`);
    return true;
  }

  private isUnauthorizedAccess(error: any): boolean {
    return (
      !!error?.message?.toLowerCase().includes('forbidden') ||
      !!error?.message?.toLowerCase()?.includes('access denied')
    );
  }
}
