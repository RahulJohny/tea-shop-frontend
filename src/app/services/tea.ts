import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root',
})
export class Tea {
 private http = inject(HttpClient);

  // private apiUrl = 'http://localhost:5000/api';

// private apiUrl = 'http://192.168.1.10:5000/api';

// private baseUrl = 'http://192.168.1.10:5000';

private apiUrl = 'https://tea-shop-backend-6shi.onrender.com/api';

private baseUrl = 'https://tea-shop-backend-6shi.onrender.com';
  private auth = inject(Auth);

private authHeaders(): HttpHeaders {

  const token = this.auth.getToken();
  

  return token
    ? new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    : new HttpHeaders();

}
  private getHeaders() {
    return new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token')}`
    });
  }

  getProducts() {
    return this.http.get<any[]>(
      `${this.apiUrl}/products`
    );
  }

  

  updateProduct(id: number, data: any) {
    return this.http.put(
      `${this.apiUrl}/products/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteProduct(id: number) {
    return this.http.delete(
      `${this.apiUrl}/products/${id}`,
      { headers: this.getHeaders() }
    );
  }

  // addOffer(data: any) {
  //   return this.http.post(
  //     `${this.apiUrl}/offers`,
  //     data,
  //     { headers: this.getHeaders() }
  //   );
  // }

  // updateOffer(id: number, data: any) {
  //   return this.http.put(
  //     `${this.apiUrl}/offers/${id}`,
  //     data,
  //     { headers: this.getHeaders() }
  //   );
  // }

  // deleteOffer(id: number) {
  //   return this.http.delete(
  //     `${this.apiUrl}/offers/${id}`,
  //     { headers: this.getHeaders() }
  //   );
  // }

  getCategories() {
  return this.http.get<any[]>(
    `${this.apiUrl}/categories`
  );
}

getProductsByCategory(categoryId: number) {
  return this.http.get<any[]>(
    `${this.apiUrl}/products/category/${categoryId}`
  );
}

uploadProductImage(productId: number, file: File) {

  const formData = new FormData();

  formData.append('image', file);

  return this.http.put<any>(
    `${this.apiUrl}/products/${productId}/image`,
    formData,
    {
      headers: this.authHeaders()
    }
  );
}

// private authHeaders() {

//    const token = localStorage.getItem('token')

//   return new HttpHeaders({
//     Authorization: `Bearer ${token}`
//   });
// }

getImageUrl(imageUrl: string | null): string {

    if (!imageUrl || imageUrl.includes('/uploads/undefined')) {
        return 'assets/no-image.png';
    }

    if (imageUrl.startsWith('http://') ||
        imageUrl.startsWith('https://')) {
        return imageUrl;
    }

    return `${this.baseUrl}/${imageUrl.replace(/^\/+/, '')}`;
}

register(data: any) {
  return this.http.post<any>(
    `${this.apiUrl}/auth/register`,
    data
  );
}


// Customer offers
getOffers() {
  return this.http.get<any[]>(
    `${this.apiUrl}/offers`
  );
}

// Admin offers
getAdminOffers() {
  return this.http.get<any[]>(
    `${this.apiUrl}/offers/admin`,
    {
      headers: this.authHeaders()
    }
  );
}

// Create offer
addOffer(data: FormData) {
  return this.http.post<any>(
    `${this.apiUrl}/offers`,
    data,
    {
      headers: this.authHeaders().delete('Content-Type')
    }
  );
}

// Update offer
updateOffer(id: number, data: FormData) {
  return this.http.put<any>(
    `${this.apiUrl}/offers/${id}`,
    data,
    {
      headers: this.authHeaders().delete('Content-Type')
    }
  );
}

// Delete offer
deleteOffer(id: number) {
  return this.http.delete<any>(
    `${this.apiUrl}/offers/${id}`,
    {
      headers: this.authHeaders()
    }
  );
}


getAdminProducts() {

  return this.http.get<any[]>(
    `${this.apiUrl}/products/admin`,
    { headers: this.authHeaders() }
  );

}

updateProductName(
  id: number,
  name: string,
  price: number
) {

  return this.http.put<any>(
    `${this.apiUrl}/products/${id}/name`,
    {
      name: name,
      price: price
    },
    {
      headers: this.authHeaders()
    }
  );

}

updateProductStatus(id: number, status: number) {

  return this.http.put<any>(
    `${this.apiUrl}/products/${id}/status`,
    {
      is_available: status
    },
    { headers: this.authHeaders() }
  );

}

addCategory(name: string) {

  return this.http.post<any>(
    `${this.apiUrl}/categories`,
    {
      name: name
    },
    {
      headers: this.authHeaders()
    }
  );

}

addProduct(data: any) {

  return this.http.post<any>(
    `${this.apiUrl}/products`,
    data,
    {
      headers: this.authHeaders()
    }
  );

}

updateCategoryStatus(
  categoryId: number,
  status: number
) {

  return this.http.put<any>(
    `${this.apiUrl}/categories/${categoryId}/status`,
    {
      is_active: status
    },
    {
      headers: this.authHeaders()
    }
  );

}

}