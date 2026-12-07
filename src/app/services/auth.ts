import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  // private api = 'http://localhost:5000/api/auth';
  // private api = 'https://tea-shop-backend.onrender.com/api/admin';
  private api = 'https://tea-shop-backend-6shi.onrender.com/api/auth';

  login(data: any) {

    return this.http.post<any>(
      `${this.api}/login`, data
    ).pipe(

      tap((response: any) => {

        if (isPlatformBrowser(this.platformId) && response.token) {
          localStorage.setItem('token', response.token);
        }

      })

    );

  }

  getToken(): string | null {

    if (isPlatformBrowser(this.platformId)) {
      return localStorage.getItem('token');
    }

    return null;

  }

  logout(): void {

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
    }

  }

  isLoggedIn(): boolean {

    return !!this.getToken();

  }

  

}

