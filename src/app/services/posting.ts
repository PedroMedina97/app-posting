import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Env } from '../Env/env';

@Injectable({
  providedIn: 'root',
})
export class Posting {
  userToken: string;
  permissions: any;

  constructor(public http: HttpClient) { }

  saveUserDataInLocalStorage(userName: string) {
    localStorage.setItem('userName', userName);
    /* localStorage.setItem('userId', userId); */
  }

  getData(endpoint: string) {
    const url = `${Env.apiUrl}${endpoint}`;
   /*  console.log(url); */
    return this.http.get(url);
  }

  getDataById(endpoint: string, id: any) {
    const url = `${Env.apiUrl}${endpoint}/` + id;
   /*  console.log(url);  */
    return this.http.get(url);
  }

  getDataByParam(endpoint: string, param: string, id: string) {
    const url = `${Env.apiUrl}${endpoint}/${param}/` + id;
    return this.http.get(url);
  }

  deleteData(endpoint: string, id: string) {
    const url = `${Env.apiUrl}${endpoint}/${id}`;
    /* console.log(url); */
    return this.http.delete(url);
  }

  updateData(endpoint: string, id: string, data: object) {
    const url = `${Env.apiUrl}${endpoint}/${id}`;
   /*  console.log(url); */
    return this.http.put(url, data);
  }

  createData(endpoint: string, data: object) {
    const url = `${Env.apiUrl}${endpoint}`;
   /*  console.log(url); */
    return this.http.post(url, data);
  }

  downloadPdfBlob(endpoint: string): Observable<Blob> {
    const url = `${Env.apiUrl}${endpoint}`;
    return this.http.get(url, { responseType: 'blob' });
  }

  patchData(endpoint: string, id: string, body: any){
    const url = `${Env.apiUrl}${endpoint}/${id}`;
    return this.http.patch(url, body);
  }

  getRelatedData(related: string, id?: any, endpoint?: string) {
    let url = "";
    if (id) {
      url = `${Env.apiUrl}${related}/${id}/${endpoint}`;
    }
    else {
      url = `${Env.apiUrl}${related}/${endpoint}`;
    }
   /*  console.log(url); */
    return this.http.get(url);
  }

  getRelatedDataById(related: string, relatedId: string, endpoint?: string, id?: string) {
    const url = `${Env.apiUrl}${related}/${relatedId}/${endpoint}/${id}`;
    /* console.log(url); */
    return this.http.get(url);
  }

  postRelatedData(related: string, id: string, endpoint?: string, data?: any) {
    const url = `${Env.apiUrl}${related}/${id}/${endpoint}`;
    /* console.log(url); */
    return this.http.post(url, data);
  }

  deleteRelatedData(related: string, idRelated: string, endpoint?: string, id?: string) {
    const url = `${Env.apiUrl}${related}/${idRelated}/${endpoint}/${id}`;
    return this.http.delete(url)
  }

  putRelatedData(related: string, idRelated: string, endpoint: string, id: string, data: any) {
    const url = `${Env.apiUrl}${related}/${idRelated}/${endpoint}/${id}`;
    return this.http.put(url, data)
  }

  login(credentials: any) {
    return this.http.post(`${Env.apiUrl}user/login`, credentials);
  }

  saveToken(idToken: string) {
    this.userToken = idToken;
    localStorage.setItem('token', idToken);
    let hoy = new Date();
    hoy.setTime(hoy.getTime() + 86400 * 1000);
    localStorage.setItem('expira', hoy.getTime().toString());
  }



  readToken() {
    if (localStorage.getItem('token')) {
      this.userToken = localStorage.getItem('token');
    } else {
      this.userToken = '';
    }

    return this.userToken;
  }



  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('expira');
    localStorage.removeItem('permissions');
    localStorage.removeItem('userName');
    localStorage.removeItem('userId');
    localStorage.removeItem('lastname');
    localStorage.removeItem('name');
    localStorage.removeItem('rol');
  }

  estadoAutenticado() {
    /*  if (this.userToken.length <= 2) {
       return false;
     } */
    const expira = Number(localStorage.getItem('expira'));
    const expiraDate = new Date();
    expiraDate.setTime(expira);
    return expiraDate > new Date();
  }
}
