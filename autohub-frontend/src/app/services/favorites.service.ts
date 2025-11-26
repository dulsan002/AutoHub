import { Injectable } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Observable, map } from 'rxjs';
import { Vehicle } from '../models/vehicle.model';

const GET_FAVORITES_QUERY = gql`
  query GetFavorites {
    myFavorites {
      id
      vehicle {
        id
        name
        brand {
          id
          name
        }
        category {
          id
          name
        }
        model
        price
        location
        condition
        year
        images {
          id
          image
          imageUrl
          isPrimary
        }
        owner {
          id
          username
          firstName
          lastName
        }
        isFavorite
      }
      createdAt
    }
  }
`;

const ADD_FAVORITE_MUTATION = gql`
  mutation AddFavorite($vehicleId: Int!) {
    addFavorite(vehicleId: $vehicleId) {
      favorite {
        id
        vehicle {
          id
          name
        }
      }
    }
  }
`;

const REMOVE_FAVORITE_MUTATION = gql`
  mutation RemoveFavorite($vehicleId: Int!) {
    removeFavorite(vehicleId: $vehicleId) {
      success
    }
  }
`;

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  constructor(private apollo: Apollo) {}

  getFavorites(): Observable<Vehicle[]> {
    return this.apollo.query<{ myFavorites: any[] }>({
      query: GET_FAVORITES_QUERY,
      fetchPolicy: 'network-only'
    }).pipe(
      map(result => {
        // Extract vehicles from favorites and ensure isFavorite is true
        const favorites = result.data?.myFavorites || [];
        const vehicles = favorites.map(fav => {
          const vehicle = {
            ...fav.vehicle,
            isFavorite: true
          };
          console.log('Favorite vehicle:', vehicle.id, 'isFavorite:', vehicle.isFavorite);
          return vehicle;
        });
        return vehicles;
      })
    );
  }

  addFavorite(vehicleId: number): Observable<any> {
    return this.apollo.mutate({
      mutation: ADD_FAVORITE_MUTATION,
      variables: { vehicleId: parseInt(String(vehicleId), 10) },
      refetchQueries: ['GetVehicles', 'GetVehicle', 'MyVehicles']
    });
  }

  removeFavorite(vehicleId: number): Observable<any> {
    return this.apollo.mutate({
      mutation: REMOVE_FAVORITE_MUTATION,
      variables: { vehicleId: parseInt(String(vehicleId), 10) },
      refetchQueries: ['GetVehicles', 'GetVehicle', 'MyVehicles']
    });
  }
}
