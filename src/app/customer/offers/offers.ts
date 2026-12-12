import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Tea } from '../../services/tea';

@Component({
  selector: 'app-offers',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './offers.html',
  styleUrl: './offers.scss',
})
export class Offers implements OnInit {

  private teaService = inject(Tea);
  private cdr = inject(ChangeDetectorRef);

  offers: any[] = [];

  tabs = ['Yesterday', 'Today', 'Tomorrow'];

  selectedTab = 'Today';

  loading = true;

  // Store failed image URLs
  failedImages = new Set<string>();

  ngOnInit(): void {

    this.selectedTab = 'Today';

    this.loadOffers();

  }

  // Load Customer Offers

  loadOffers(): void {

    this.loading = true;

    this.teaService.getOffers().subscribe({

      next: (data: any[]) => {

        this.failedImages.clear();

        this.offers = Array.isArray(data)
          ? data
          : [];

        this.loading = false;

        console.log('All Offers:', this.offers);
        console.log('Today Offers:', this.filteredOffers);

        console.table(
          this.filteredOffers.map(item => ({
            name: item.offer_name,
            display_image: item.display_image,
            image_url: item.image_url,
            final_image: this.getOfferImage(item)
          }))
        );

        this.cdr.detectChanges();

      },

      error: (error) => {

        console.error('Offer Error:', error);

        this.offers = [];
        this.loading = false;

        this.cdr.detectChanges();

      }

    });

  }

  // Get Indian Date

  getDate(offset: number = 0): string {

    const date = new Date(
      Date.now() + offset * 86400000
    );

    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(date);

    const year = parts.find(
      p => p.type === 'year'
    )?.value;

    const month = parts.find(
      p => p.type === 'month'
    )?.value;

    const day = parts.find(
      p => p.type === 'day'
    )?.value;

    return `${year}-${month}-${day}`;

  }

  // Selected Date

  get selectedDate(): string {

    if (this.selectedTab === 'Yesterday') {
      return this.getDate(-1);
    }

    if (this.selectedTab === 'Tomorrow') {
      return this.getDate(1);
    }

    return this.getDate();

  }

  // Select Tab

  selectTab(tab: string): void {

    this.selectedTab = tab;

  }

  // Filter Offers

  get filteredOffers(): any[] {

    const date = this.selectedDate;

    return this.offers.filter(item => {

      const startDate = String(
        item.start_date || ''
      ).substring(0, 10);

      const endDate = String(
        item.end_date || ''
      ).substring(0, 10);

      return startDate <= date &&
             endDate >= date;

    });

  }

  // Offer Status

  getStatus(item: any): string {

    const today = this.getDate();

    const startDate = String(
      item.start_date || ''
    ).substring(0, 10);

    const endDate = String(
      item.end_date || ''
    ).substring(0, 10);

    if (endDate < today) {
      return 'Expired';
    }

    if (startDate > today) {
      return 'Upcoming';
    }

    return 'Available Today';

  }

  // Get Image URL

  getImageUrl(
    imageUrl: string | null | undefined
  ): string {

    if (typeof imageUrl !== 'string') {
      return '';
    }

    const url = imageUrl.trim();

    if (
      !url ||
      url === 'undefined' ||
      url === 'null' ||
      url.includes('/uploads/undefined') ||
      url.includes('/uploads/null')
    ) {
      return '';
    }

    // Cloudinary Image
    if (
      url.startsWith('https://') ||
      url.startsWith('http://')
    ) {
      return url;
    }

    // Backend Image
    return this.teaService.getImageUrl(url);

  }

  // Get Offer Image Automatically

  getOfferImage(item: any): string {

    const products = Array.isArray(item.products)
      ? item.products
      : [];

    const images = [

      item.display_image,

      item.image_url,

      ...products.map(
        (product: any) => product.image_url
      )

    ];

    for (const image of images) {

      const url = this.getImageUrl(image);

      if (url && !this.failedImages.has(url)) {

        return url;

      }

    }

    return '';

  }

  // Handle Broken Image

  onImageError(event: Event): void {

    const image = event.target as HTMLImageElement;

    const failedUrl = image.getAttribute('src') || '';

    console.error('Offer Image Failed:', image.src);

    if (failedUrl) {

      this.failedImages.add(failedUrl);

      this.cdr.markForCheck();

    }

  }

}