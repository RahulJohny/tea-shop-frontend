// import { Component, OnInit } from '@angular/core';
import {
  Component,
  OnInit,
  inject,
  PLATFORM_ID,
  signal
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import * as QRCode from 'qrcode';

@Component({
  selector: 'app-qr-code',
  imports: [],
  templateUrl: './qr-code.html',
  styleUrl: './qr-code.scss',
})
export class QrCode implements OnInit {
// const baseUrl = window.location.origin;

  private platformId = inject(PLATFORM_ID);

  adminQR = signal('');
  customerQR = signal('');

  adminUrl = '';
  customerUrl = '';

  errorMessage = signal('');

  ngOnInit(): void {

  if (!isPlatformBrowser(this.platformId)) {
    return;
  }

  const baseUrl = window.location.origin;

  this.adminUrl = `${baseUrl}/admin/login`;
  this.customerUrl = `${baseUrl}/`;

  this.generateQRCode();
}

  async generateQRCode(): Promise<void> {

    try {

      const options = {
        width: 500,
        margin: 4,
        errorCorrectionLevel: 'H' as const,
        color: {
          dark: '#493020',
          light: '#ffffff'
        }
      };

      this.adminQR.set(
        await QRCode.toDataURL(
          this.adminUrl,
          options
        )
      );

      this.customerQR.set(
        await QRCode.toDataURL(
          this.customerUrl,
          options
        )
      );

    } catch (error) {

      console.error(error);

      this.errorMessage.set(
        'Unable to generate QR codes'
      );

    }

  }

  downloadQR(type: 'admin' | 'customer'): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const image = type === 'admin'
      ? this.adminQR()
      : this.customerQR();

    if (!image) {
      return;
    }

    const link = document.createElement('a');

    link.href = image;

    link.download = type === 'admin'
      ? 'tea-shop-admin-qr.png'
      : 'tea-shop-customer-qr.png';

    link.click();

  }

}

