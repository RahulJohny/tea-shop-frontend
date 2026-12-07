
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
// import { RouterLink } from '@angular/router';
import { Tea} from '../../services/tea'
import { Toast } from '../../services/toast';

@Component({
  selector: 'app-offers',
  imports: [CommonModule, FormsModule],
  templateUrl: './offers.html',
  styleUrl: './offers.scss',
})
export class Offers implements OnInit {
  
   private teaService = inject(Tea);

  offers: any[] = [];

  tabs = ['Yesterday', 'Today', 'Tomorrow'];

  selectedTab = 'Today';

  loading = true;

  ngOnInit(): void {
    this.loadOffers();
  }

  // Load Customer Offers

  loadOffers(): void {

    this.loading = true;

    this.teaService.getOffers().subscribe({

      next: (data: any[]) => {

        this.offers = Array.isArray(data)
          ? data
          : [];

        this.loading = false;

      },

      error: (error) => {

        console.error('Offer Error:', error);

        this.loading = false;

      }

    });

  }

  // Get Date in Indian Timezone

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

  // Selected Tab Date

  get selectedDate(): string {

    if (this.selectedTab === 'Yesterday') {
      return this.getDate(-1);
    }

    if (this.selectedTab === 'Tomorrow') {
      return this.getDate(1);
    }

    return this.getDate();

  }

  // Change Tab

  selectTab(tab: string): void {

    this.selectedTab = tab;

  }

  // Filter Offers Based on Selected Date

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

  // Image URL

  getImageUrl(
    imageUrl: string | null | undefined
  ): string {

    if (!imageUrl) return '';

    return this.teaService.getImageUrl(imageUrl);

  }

}