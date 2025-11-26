import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AssetService {
  private readonly ASSETS_PATH = 'assets/images';
  private readonly PLACEHOLDER_VEHICLE = `${this.ASSETS_PATH}/placeholders/no-image.png`;
  private readonly PLACEHOLDER_BRAND = `${this.ASSETS_PATH}/placeholders/no-logo.png`;
  private readonly PLACEHOLDER_AVATAR = `${this.ASSETS_PATH}/placeholders/avatar.png`;

  /**
   * Get vehicle image URL with fallback to placeholder
   */
  getVehicleImage(imageUrl?: string | null): string {
    if (!imageUrl) {
      return this.PLACEHOLDER_VEHICLE;
    }
    
    // If it's already a full URL (external service), return as is
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    
    // If it's a local path, prepend assets path
    return `${this.ASSETS_PATH}/vehicles/${imageUrl}`;
  }

  /**
   * Get brand logo URL with fallback to placeholder
   */
  getBrandLogo(logoUrl?: string | null): string {
    if (!logoUrl) {
      return this.PLACEHOLDER_BRAND;
    }
    
    if (logoUrl.startsWith('http://') || logoUrl.startsWith('https://')) {
      return logoUrl;
    }
    
    return `${this.ASSETS_PATH}/brands/${logoUrl}`;
  }

  /**
   * Get user avatar URL with fallback to placeholder
   */
  getUserAvatar(avatarUrl?: string | null): string {
    if (!avatarUrl) {
      return this.PLACEHOLDER_AVATAR;
    }
    
    if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://')) {
      return avatarUrl;
    }
    
    return `${this.ASSETS_PATH}/users/${avatarUrl}`;
  }

  /**
   * Get placeholder image URL
   */
  getPlaceholder(type: 'vehicle' | 'brand' | 'avatar'): string {
    switch (type) {
      case 'vehicle':
        return this.PLACEHOLDER_VEHICLE;
      case 'brand':
        return this.PLACEHOLDER_BRAND;
      case 'avatar':
        return this.PLACEHOLDER_AVATAR;
      default:
        return this.PLACEHOLDER_VEHICLE;
    }
  }

  /**
   * Handle image load error - set placeholder
   */
  onImageError(event: Event, type: 'vehicle' | 'brand' | 'avatar' = 'vehicle'): void {
    const img = event.target as HTMLImageElement;
    img.src = this.getPlaceholder(type);
  }
}
