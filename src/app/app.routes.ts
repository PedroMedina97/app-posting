import { Routes } from "@angular/router"
import { Home } from "./pages/home/home";

export const ROUTES: Routes = [
    { path: 'home', component: Home },
    { path: '**', redirectTo: 'home' },
    { path: '', redirectTo: 'home', pathMatch: 'full' }
];