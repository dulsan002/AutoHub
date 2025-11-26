# Media Files

This folder contains user-uploaded media files for the AutoHub backend.

## Folder Structure

```
media/
├── vehicles/    # User-uploaded vehicle photos
├── brands/      # Brand logos uploaded by admin
├── users/       # User profile pictures
└── README.md    # This file
```

## Configuration

**Django Settings:**

- `MEDIA_URL = 'media/'`
- `MEDIA_ROOT = BASE_DIR / 'media'`

**URL Configuration:**
Add to `urls.py` for development:

```python
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # ... your urls
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

## Usage

### In Django Models:

```python
class VehicleImage(models.Model):
    image = models.ImageField(upload_to='vehicles/')
    # Saves to: media/vehicles/filename.jpg
```

### Accessing Files:

- **Development:** `http://localhost:8000/media/vehicles/image.jpg`
- **Production:** Use cloud storage (AWS S3, Cloudinary, etc.)

## Upload Limits

- Max file size: 5MB (configurable)
- Allowed formats: JPG, PNG, WebP
- Images are automatically resized if needed

## Security

- Never commit uploaded files to Git (already in .gitignore)
- Validate file types before upload
- Scan for malware in production
- Use signed URLs for sensitive content

## Backup

- Regular backups recommended for production
- Consider cloud storage for scalability
- Keep backups separate from application server
