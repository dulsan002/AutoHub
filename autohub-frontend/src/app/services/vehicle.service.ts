import { Injectable } from '@angular/core';
import { Apollo, gql } from 'apollo-angular';
import { Observable, map } from 'rxjs';
import { Vehicle, VehicleFilters } from '../models/vehicle.model';

const GET_VEHICLES_QUERY = gql`
  query GetVehicles($page: Int, $pageSize: Int, $search: String, $brandId: Int, $categoryId: Int, $condition: String, $minPrice: Decimal, $maxPrice: Decimal) {
    vehicles(page: $page, pageSize: $pageSize, search: $search, brandId: $brandId, categoryId: $categoryId, condition: $condition, minPrice: $minPrice, maxPrice: $maxPrice) {
      id
      name
      brand {
        id
        name
      }
      model
      condition
      year
      price
      location
      category {
        id
        name
      }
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
        location
      }
      isFavorite
      createdAt
    }
  }
`;

const GET_VEHICLE_QUERY = gql`
  query GetVehicle($id: Int!) {
    vehicle(id: $id) {
      id
      name
      brand {
        id
        name
      }
      model
      trim
      condition
      year
      price
      location
      fuelType
      bodyType
      engineCapacity
      mileage
      description
      category {
        id
        name
      }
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
        email
        phone
        location
      }
      isFavorite
      createdAt
    }
  }
`;

const CREATE_VEHICLE_MUTATION = gql`
  mutation CreateVehicle(
    $name: String!
    $brandId: Int!
    $model: String!
    $trim: String
    $year: Int!
    $condition: String!
    $transmission: String!
    $bodyType: String!
    $fuelType: String!
    $engineCapacity: Decimal!
    $mileage: Int!
    $price: Decimal!
    $location: String!
    $description: String!
    $categoryId: Int!
    $imageUrls: [String]
  ) {
    createVehicle(
      name: $name
      brandId: $brandId
      model: $model
      trim: $trim
      year: $year
      condition: $condition
      transmission: $transmission
      bodyType: $bodyType
      fuelType: $fuelType
      engineCapacity: $engineCapacity
      mileage: $mileage
      price: $price
      location: $location
      description: $description
      categoryId: $categoryId
      imageUrls: $imageUrls
    ) {
      success
      vehicleId
      message
    }
  }
`;

const UPDATE_VEHICLE_MUTATION = gql`
  mutation UpdateVehicle(
    $id: Int!
    $name: String
    $brandId: Int
    $model: String
    $trim: String
    $year: Int
    $condition: String
    $transmission: String
    $bodyType: String
    $fuelType: String
    $engineCapacity: Decimal
    $mileage: Int
    $price: Decimal
    $location: String
    $description: String
    $categoryId: Int
    $imageUrls: [String]
    $replaceImages: Boolean
  ) {
    updateVehicle(
      id: $id
      name: $name
      brandId: $brandId
      model: $model
      trim: $trim
      year: $year
      condition: $condition
      transmission: $transmission
      bodyType: $bodyType
      fuelType: $fuelType
      engineCapacity: $engineCapacity
      mileage: $mileage
      price: $price
      location: $location
      description: $description
      categoryId: $categoryId
      imageUrls: $imageUrls
      replaceImages: $replaceImages
    ) {
      success
      message
    }
  }
`;

const DELETE_VEHICLE_MUTATION = gql`
  mutation DeleteVehicle($id: Int!) {
    deleteVehicle(id: $id) {
      success
    }
  }
`;

const GET_BRANDS_QUERY = gql`
  query GetBrands {
    brands {
      id
      name
    }
  }
`;

const GET_CATEGORIES_QUERY = gql`
  query GetCategories {
    categories {
      id
      name
    }
  }
`;

const MY_VEHICLES_QUERY = gql`
  query MyVehicles {
    myVehicles {
      id
      name
      brand {
        id
        name
      }
      model
      price
      location
      condition
      images {
        id
        image
        imageUrl
        isPrimary
      }
      isFavorite
      createdAt
    }
  }
`;

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  constructor(private apollo: Apollo) {}

  getVehicles(filters?: VehicleFilters, page = 1, pageSize = 12): Observable<Vehicle[]> {
    return this.apollo.query<{ vehicles: Vehicle[] }>({
      query: GET_VEHICLES_QUERY,
      variables: { 
        page,
        pageSize,
        search: filters?.search,
        brandId: filters?.brandId,
        categoryId: filters?.categoryId,
        condition: filters?.condition,
        minPrice: filters?.minPrice,
        maxPrice: filters?.maxPrice
      },
      fetchPolicy: 'network-only'
    }).pipe(
      map(result => result.data?.vehicles || [])
    );
  }

  getVehicle(id: number): Observable<Vehicle> {
    return this.apollo.query<{ vehicle: Vehicle }>({
      query: GET_VEHICLE_QUERY,
      variables: { id },
      fetchPolicy: 'network-only'
    }).pipe(
      map(result => result.data!.vehicle)
    );
  }

  createVehicle(input: any): Observable<any> {
    return this.apollo.mutate({
      mutation: CREATE_VEHICLE_MUTATION,
      variables: input
    });
  }

  updateVehicle(id: number, input: any): Observable<any> {
    const vehicleId = parseInt(String(id), 10);
    return this.apollo.mutate({
      mutation: UPDATE_VEHICLE_MUTATION,
      variables: { id: vehicleId, ...input }
    });
  }

  deleteVehicle(id: number): Observable<any> {
    const vehicleId = parseInt(String(id), 10);
    console.log('Deleting vehicle with ID:', vehicleId, 'Type:', typeof vehicleId);
    return this.apollo.mutate({
      mutation: DELETE_VEHICLE_MUTATION,
      variables: { id: vehicleId },
      refetchQueries: ['MyVehicles']
    }).pipe(
      map(result => {
        console.log('Delete mutation result:', result);
        return result.data;
      })
    );
  }

  getMyVehicles(): Observable<Vehicle[]> {
    return this.apollo.query<{ myVehicles: Vehicle[] }>({
      query: MY_VEHICLES_QUERY,
      fetchPolicy: 'network-only'
    }).pipe(
      map(result => result.data?.myVehicles || [])
    );
  }

  getBrands(): Observable<any[]> {
    return this.apollo.query<{ brands: any[] }>({
      query: GET_BRANDS_QUERY,
      fetchPolicy: 'cache-first'
    }).pipe(
      map(result => result.data?.brands || [])
    );
  }

  getCategories(): Observable<any[]> {
    return this.apollo.query<{ categories: any[] }>({
      query: GET_CATEGORIES_QUERY,
      fetchPolicy: 'cache-first'
    }).pipe(
      map(result => result.data?.categories || [])
    );
  }
}
