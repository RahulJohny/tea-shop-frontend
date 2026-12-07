import {
  Injectable,
  inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root',
})
export class Toast {
   private toastr = inject(ToastrService);
  private platformId = inject(PLATFORM_ID);

  success(message: string, title = 'Success'): void {

    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.toastr.success(message, title);
      }, 0);
    }

  }

  error(message: string, title = 'Error'): void {

    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.toastr.error(message, title);
      }, 0);
    }

  }

  warning(message: string, title = 'Warning'): void {

    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.toastr.warning(message, title);
      }, 0);
    }

  }

  info(message: string, title = 'Information'): void {

    if (isPlatformBrowser(this.platformId)) {
      setTimeout(() => {
        this.toastr.info(message, title);
      }, 0);
    }

  }

}