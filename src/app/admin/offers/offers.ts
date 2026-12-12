// import { Component } from '@angular/core';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Tea} from '../../services/tea'
import { Toast } from '../../services/toast';

@Component({
  selector: 'app-admin-offers',
  imports: [CommonModule, FormsModule,RouterLink],
  templateUrl: './offers.html',
  styleUrl: './offers.scss',
})
export class Offers implements OnInit{
 private teaService = inject(Tea);
  private toast = inject(Toast);
  private cdr = inject(ChangeDetectorRef);

  offers: any[] = [];
  products: any[] = [];
  selectedProducts: any[] = [];

  productSearch: string = '';

  tabs = ['Yesterday', 'Today', 'Tomorrow'];
  selectedTab = 'Today';

  showModal = false;
  isEdit = false;
  saving = false;

  editId = 0;

  selectedFile: File | null = null;
  imagePreview = '';

  offer: any = this.emptyOffer();

 ngOnInit(): void {
    this.selectedTab = 'Today';

    this.loadOffers();
    this.loadProducts();
}

  // ==============================
  // Date Functions
  // ==============================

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

    const year = parts.find(p => p.type === 'year')?.value;
    const month = parts.find(p => p.type === 'month')?.value;
    const day = parts.find(p => p.type === 'day')?.value;

    return `${year}-${month}-${day}`;
  }

  get selectedDate(): string {

    if (this.selectedTab === 'Yesterday') {
      return this.getDate(-1);
    }

    if (this.selectedTab === 'Tomorrow') {
      return this.getDate(1);
    }

    return this.getDate();
  }

  // selectTab(tab: string): void {
  //   this.selectedTab = tab;
  // }

  // ==============================
  // Default Offer Object
  // ==============================

  emptyOffer() {

    return {
      offer_type: 'SINGLE',
      offer_name: '',
      offer_description: '',
      discount_percentage: 10,
      start_date: this.getDate(),
      end_date: this.getDate(),
      is_active: true
    };

  }

  // ==============================
  // Load Offers
  // ==============================

  loadOffers(): void {

    this.teaService.getAdminOffers().subscribe({

        next: (data: any[]) => {

            this.offers = data || [];

            // Refresh UI automatically
            this.cdr.detectChanges();

        },

        error: (error) => {

            console.error('Offer Error:', error);

            this.offers = [];

            this.toast.error(
                error.error?.message ||
                'Unable to load offers'
            );

            this.cdr.detectChanges();

        }

    });

}

  // ==============================
  // Load Products
  // ==============================

 loadProducts(): void {

    this.teaService.getProducts().subscribe({

        next: (data: any[]) => {

            this.products = data || [];

            // Refresh UI automatically
            this.cdr.detectChanges();

        },

        error: (error) => {

            console.error('Product Error:', error);

            this.products = [];

            this.cdr.detectChanges();

        }

    });

}

  // ==============================
  // Filter Yesterday, Today,
  // Tomorrow Offers
  // ==============================

  get filteredOffers(): any[] {

    const date = this.selectedDate;

    return this.offers.filter(item => {

      const startDate =
        String(item.start_date || '').substring(0, 10);

      const endDate =
        String(item.end_date || '').substring(0, 10);

      return startDate <= date &&
             endDate >= date;

    });

  }

  // ==============================
  // Search Products
  // ==============================

  get searchProducts(): any[] {

    const search = this.productSearch
      .trim()
      .toLowerCase();

    return this.products.filter(product => {

      const name = String(
        product.name || ''
      ).toLowerCase();

      const category = String(
        product.category_name || ''
      ).toLowerCase();

      return name.includes(search) ||
             category.includes(search);

    });

  }

  // ==============================
  // Open Add Offer Modal
  // ==============================

  openAddModal(): void {

    this.isEdit = false;
    this.editId = 0;

    this.offer = this.emptyOffer();

    this.offer.start_date = this.selectedDate;
    this.offer.end_date = this.selectedDate;

    this.selectedProducts = [];
    this.productSearch = '';

    this.selectedFile = null;
    this.imagePreview = '';

    this.showModal = true;

  }

  selectTab(tab: string): void {

    this.selectedTab = tab;

    this.cdr.detectChanges();

}

  // ==============================
  // Change Offer Type
  // ==============================

  changeOfferType(type: string): void {

    this.offer.offer_type = type;

    if (type === 'SINGLE') {

      this.selectedProducts =
        this.selectedProducts.slice(0, 1);

      if (this.selectedProducts.length > 0) {
        this.selectedProducts[0].quantity = 1;
      }

    }

    if (!this.isEdit) {

      if (type === 'COMBO') {

        this.offer.offer_name =
          'Special Combo Offer';

      } else {

        this.offer.offer_name =
          this.selectedProducts.length > 0
            ? this.selectedProducts[0].name + ' Offer'
            : '';

      }

    }

    this.updateProductPreview();

  }

  

  // ==============================
  // Select Single / Multiple Product
  // ==============================

  toggleProduct(product: any): void {

    const productId = Number(product.id);

    const existing = this.selectedProducts.find(
      item => item.id === productId
    );

    if (existing) {

      this.removeProduct(productId);
      return;

    }

    const selectedProduct = {
      id: productId,
      name: product.name,
      price: Number(product.price),
      image_url: product.image_url,
      quantity: 1
    };

    if (this.offer.offer_type === 'SINGLE') {

      this.selectedProducts = [selectedProduct];

      if (!this.isEdit) {
        this.offer.offer_name =
          product.name + ' Offer';
      }

    } else {

      this.selectedProducts.push(selectedProduct);

      if (!this.offer.offer_name.trim()) {

        this.offer.offer_name =
          'Special Combo Offer';

      }

    }

    this.updateProductPreview();

  }

  // ==============================
  // Check Product Selected
  // ==============================

  isSelected(productId: number): boolean {

    return this.selectedProducts.some(
      item => item.id === Number(productId)
    );

  }

  // ==============================
  // Remove Product
  // ==============================

  removeProduct(productId: number): void {

    this.selectedProducts =
      this.selectedProducts.filter(
        item => item.id !== Number(productId)
      );

    this.updateProductPreview();

  }

  // ==============================
  // Increase / Decrease Quantity
  // ==============================

  changeQuantity(
    productId: number,
    value: number
  ): void {

    const product = this.selectedProducts.find(
      item => item.id === Number(productId)
    );

    if (!product) return;

    product.quantity = Math.max(
      1,
      Number(product.quantity) + value
    );

  }

  getQuantity(productId: number): number {

    const product = this.selectedProducts.find(
      item => item.id === Number(productId)
    );

    return product?.quantity || 1;

  }

  // ==============================
  // Original Price Calculation
  // ==============================

  get originalPrice(): number {

    return this.selectedProducts.reduce(
      (total, product) => {

        return total +
          Number(product.price) *
          Number(product.quantity);

      },
      0
    );

  }

  // ==============================
  // Discount Amount Calculation
  // ==============================

  get discountAmount(): number {

    const discount = Number(
      this.offer.discount_percentage || 0
    );

    if (
      !Number.isFinite(discount) ||
      discount < 0 ||
      discount > 100
    ) {
      return 0;
    }

    return Number(
      (this.originalPrice * discount / 100)
        .toFixed(2)
    );

  }

  // ==============================
  // Final Offer / Combo Price
  // ==============================

  get offerPrice(): number {

    return Number(
      (this.originalPrice - this.discountAmount)
        .toFixed(2)
    );

  }

  // ==============================
  // Product Image Preview
  // ==============================

  updateProductPreview(): void {

    // Preserve custom uploaded or existing offer image
    if (this.selectedFile || this.isEdit) {
      return;
    }

    const product = this.selectedProducts.find(
      item => item.image_url
    );

    this.imagePreview = product
      ? this.getImageUrl(product.image_url)
      : '';

  }

  // ==============================
  // Upload Offer Image
  // ==============================

  onImageSelected(event: Event): void {

    const input =
      event.target as HTMLInputElement;

    const file = input.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {

      // alert('Please select JPG, PNG or WEBP image');
     

        setTimeout(() => {
      this.toast.error(
       'Please select JPG, PNG or WEBP image'
      );
    }, 0);

      input.value = '';

      return;

    }

    if (file.size > 5 * 1024 * 1024) {

      // alert('Maximum image size is 5 MB');
       setTimeout(() => {
      this.toast.error(
        'Maximum image size is 5 MB'
      );
    }, 0);

      input.value = '';

      return;

    }

    this.selectedFile = file;

    const reader = new FileReader();

    reader.onload = () => {

      if (this.selectedFile === file) {
        this.imagePreview = reader.result as string;
      }

    };

    reader.readAsDataURL(file);

  }

  // ==============================
  // Edit Existing Offer
  // ==============================

  editOffer(item: any): void {

    this.isEdit = true;
    this.editId = item.id;

    this.offer = {

      offer_type: item.offer_type || 'SINGLE',

      offer_name:
        item.offer_name || item.product_name || '',

      offer_description:
        item.offer_description || '',

      discount_percentage:
        Number(item.discount_percentage),

      start_date:
        String(item.start_date).substring(0, 10),

      end_date:
        String(item.end_date).substring(0, 10),

      is_active:
        item.is_active === true ||
        Number(item.is_active) === 1

    };

    this.selectedProducts = (item.products || [])
      .map((product: any) => ({

        id: Number(product.product_id),

        name: product.name,

        price: Number(product.price),

        quantity: Number(product.quantity || 1),

        image_url: product.image_url

      }));

    this.selectedFile = null;
    this.productSearch = '';

    this.imagePreview = this.getImageUrl(
      item.display_image || item.image_url
    );

    this.showModal = true;

  }

  // ==============================
  // Save / Update Offer
  // ==============================

  saveOffer(): void {

    if (this.saving) return;

    // Product Validation

    if (this.selectedProducts.length === 0) {

      // alert('Please select a product');
       setTimeout(() => {
      this.toast.error(
       'Please select a product'
      );
    }, 0);
      return;

    }

    if (
      this.offer.offer_type === 'SINGLE' &&
      this.selectedProducts.length !== 1
    ) {

      // alert('Please select only one product');
       setTimeout(() => {
      this.toast.error(
        'Please select only one product'
      );
    }, 0);
      return;

    }

    if (
      this.offer.offer_type === 'COMBO' &&
      this.selectedProducts.length < 2
    ) {

      // alert('Please select at least two products for combo offer');
       setTimeout(() => {
      this.toast.error(
        'Please select at least two products for combo offer'
      );
    }, 0);
      return;

    }

    // Offer Name Validation

    if (!this.offer.offer_name.trim()) {

      // alert('Please enter offer name');
       setTimeout(() => {
      this.toast.success(
        'Please enter offer name'
      );
    }, 0);
      return;

    }

    if (this.offer.offer_name.trim().length > 150) {

      // alert('Offer name cannot exceed 150 characters');
        setTimeout(() => {
      this.toast.success(
        'Offer name cannot exceed 150 characters'
      );
    }, 0);
      return;

    }

    // Discount Validation

    const discount = Number(
      this.offer.discount_percentage
    );

    if (
      !Number.isFinite(discount) ||
      discount < 0.01 ||
      discount > 100
    ) {

      // alert('Discount must be between 0.01 and 100');
        setTimeout(() => {
      this.toast.error(
        'Offer name cannot exceed 150 characters'
      );
    }, 0);
      return;

    }

    // Date Validation

    if (
      !this.offer.start_date ||
      !this.offer.end_date
    ) {

      // alert('Please select offer dates');
        setTimeout(() => {
      this.toast.error(
        'Please select offer dates'
      );
    }, 0);
      return;

    }

    if (
      this.offer.end_date <
      this.offer.start_date
    ) {

      // alert('End date cannot be before start date');
        setTimeout(() => {
      this.toast.error(
        'End date cannot be before start date'
      );
    }, 0);
      return;

    }

    // Prepare FormData

    const formData = new FormData();

    formData.append(
      'offer_type',
      this.offer.offer_type
    );

    formData.append(
      'offer_name',
      this.offer.offer_name.trim()
    );

    formData.append(
      'offer_description',
      this.offer.offer_description || ''
    );

    formData.append(
      'discount_percentage',
      String(discount)
    );

    formData.append(
      'start_date',
      this.offer.start_date
    );

    formData.append(
      'end_date',
      this.offer.end_date
    );

    formData.append(
      'is_active',
      String(this.offer.is_active)
    );

    // Multiple Product Payload

    const selectedItems =
      this.selectedProducts.map(product => ({

        product_id: product.id,

        quantity: product.quantity

      }));

    formData.append(
      'products',
      JSON.stringify(selectedItems)
    );

    // Offer Image

    if (this.selectedFile) {

      formData.append(
        'image',
        this.selectedFile
      );

    }

    this.saving = true;

    // Add or Update API

    const request = this.isEdit

      ? this.teaService.updateOffer(
          this.editId,
          formData
        )

      : this.teaService.addOffer(formData);

    request.subscribe({

  next: (response) => {

    this.saving = false;

    this.closeModal();

    this.loadOffers();

    this.cdr.markForCheck();

    setTimeout(() => {
      this.toast.success(
        response.message || 'Offer saved successfully'
      );
    }, 0);

  },

  error: (error) => {

    this.saving = false;

    this.cdr.markForCheck();

    setTimeout(() => {
      this.toast.error(
        error.error?.message || 'Unable to save offer'
      );
    }, 0);

  }

});

  }

  // ==============================
  // Delete Offer
  // ==============================

  deleteOffer(id: number): void {

    const confirmed = confirm(
      'Are you sure you want to delete this offer?'
    );

    if (!confirmed) return;

    this.teaService.deleteOffer(id).subscribe({

      next: (response) => {

        // alert(
        //   response.message ||
        //   'Offer deleted successfully'
        // );

        setTimeout(() => {
      this.toast.success(
        response.message || 'Offer deleted successfully'
      );
    }, 0);

        this.loadOffers();

      },

      error: (error) => {

        console.error(error);

        // alert(
        //   error.error?.message ||
        //   'Unable to delete offer'
        // );

        setTimeout(() => {
      this.toast.error(
        error.error?.message || 'Offer saved successfully'
      );
    }, 0);

      }

    });

  }

  // ==============================
  // Offer Status
  // ==============================

  getStatus(item: any): string {

    if (
      item.is_active !== true &&
      Number(item.is_active) !== 1
    ) {
      return 'Disabled';
    }

    const today = this.getDate();

    const startDate =
      String(item.start_date).substring(0, 10);

    const endDate =
      String(item.end_date).substring(0, 10);

    if (endDate < today) {
      return 'Expired';
    }

    if (startDate > today) {
      return 'Upcoming';
    }

    return 'Active';

  }

  // ==============================
  // Get Image URL
  // ==============================

  getImageUrl(
    imageUrl: string | null | undefined
  ): string {

    if (!imageUrl) return '';

    return this.teaService.getImageUrl(imageUrl);

  }

  // ==============================
  // Close Modal
  // ==============================

  closeModal() {

    if (this.saving) return;

    this.showModal = false;

    this.selectedFile = null;
    this.imagePreview = '';
    this.selectedProducts = [];
    this.productSearch = '';

    this.offer = this.emptyOffer();

    this.isEdit = false;
    this.editId = 0;

  }

}