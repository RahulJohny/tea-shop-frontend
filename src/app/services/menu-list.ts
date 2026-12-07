import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class MenuList {
  
private http = inject(HttpClient);

  private api = 'http://localhost:5000/api';

  login(data: any) {
    return this.http.post<any>(
      `${this.api}/auth/login`, data
    );
  }

  getProducts() {
    return this.http.get<any[]>(
      `${this.api}/products`
    );
  }

  getOffers() {
    return this.http.get<any[]>(
      `${this.api}/offers`
    );
  }

  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token')}`
    });
  }

  addProduct(data: any) {
    return this.http.post(
      `${this.api}/products`,
      data,
      { headers: this.getHeaders() }
    );
  }

  updateProduct(id: number, data: any) {
    return this.http.put(
      `${this.api}/products/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteProduct(id: number) {
    return this.http.delete(
      `${this.api}/products/${id}`,
      { headers: this.getHeaders() }
    );
  }

  addOffer(data: any) {
    return this.http.post(
      `${this.api}/offers`,
      data,
      { headers: this.getHeaders() }
    );
  }

  updateOffer(id: number, data: any) {
    return this.http.put(
      `${this.api}/offers/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteOffer(id: number) {
    return this.http.delete(
      `${this.api}/offers/${id}`,
      { headers: this.getHeaders() }
    );
  }
}
