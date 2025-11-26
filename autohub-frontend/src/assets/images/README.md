# Assets - Images

This folder contains all static images for the AutoHub application.

## Folder Structure

```
assets/images/
├── vehicles/       # Vehicle photos and thumbnails
├── brands/         # Brand logos (Toyota, Honda, BMW, etc.)
├── placeholders/   # Placeholder images for missing content
└── README.md       # This file
```

## Usage

### Vehicle Images

- Store vehicle photos in `vehicles/`
- Recommended size: 800x600px or 1200x800px
- Format: JPG, PNG, WebP
- Naming: `vehicle-{id}-{index}.jpg`

### Brand Logos

- Store brand logos in `brands/`
- Recommended size: 200x200px (square)
- Format: PNG with transparent background
- Naming: `{brand-name}-logo.png`

### Placeholders

- Default images when content is missing
- `no-image.png` - Default vehicle image
- `no-logo.png` - Default brand logo
- `avatar.png` - Default user avatar

## Adding Images

### From Angular Component:

```typescript
// In your component
imageUrl = "assets/images/vehicles/vehicle-1-1.jpg";
logoUrl = "assets/images/brands/toyota-logo.png";
```

### In HTML Template:

```html
<img [src]="'assets/images/vehicles/' + vehicleId + '.jpg'" alt="Vehicle" /> <img src="assets/images/placeholders/no-image.png" alt="No image" />
```

## Notes

- All images in `assets/` are bundled with the Angular app
- For production, consider using a CDN for large images
- Keep file sizes optimized (use compression tools)
- Use WebP format for better performance
