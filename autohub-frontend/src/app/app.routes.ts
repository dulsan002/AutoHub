import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { VehicleDetailsComponent } from './pages/vehicle-details/vehicle-details.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { PostVehicleComponent } from './pages/post-vehicle/post-vehicle.component';
import { MyVehiclesComponent } from './pages/my-vehicles/my-vehicles.component';
import { FavoritesComponent } from './pages/favorites/favorites.component';
import { MessagesComponent } from './pages/messages/messages.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'vehicles/:id', component: VehicleDetailsComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'post-vehicle', component: PostVehicleComponent },
  { path: 'edit-vehicle/:id', component: PostVehicleComponent },
  { path: 'my-vehicles', component: MyVehiclesComponent },
  { path: 'favorites', component: FavoritesComponent },
  { path: 'messages', component: MessagesComponent },
  { path: '**', redirectTo: '' }
];
