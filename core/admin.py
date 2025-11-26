from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Vehicle, VehicleImage, Category, Brand, Favorite, Conversation, Message


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'phone', 'location', 'is_banned', 'is_staff']
    list_filter = ['is_banned', 'is_staff', 'is_superuser']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('phone', 'location', 'is_banned')}),
    )
    actions = ['ban_users', 'unban_users']
    
    def ban_users(self, request, queryset):
        queryset.update(is_banned=True)
    ban_users.short_description = 'Ban selected users'
    
    def unban_users(self, request, queryset):
        queryset.update(is_banned=False)
    unban_users.short_description = 'Unban selected users'


class VehicleImageInline(admin.TabularInline):
    model = VehicleImage
    extra = 1


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ['name', 'brand', 'model', 'year', 'price', 'owner', 'is_approved', 'is_reported', 'view_count', 'created_at']
    list_filter = ['is_approved', 'is_reported', 'condition', 'brand', 'category', 'created_at']
    search_fields = ['name', 'model', 'description', 'owner__username']
    inlines = [VehicleImageInline]
    actions = ['approve_vehicles', 'remove_vehicles', 'mark_reported']
    
    def approve_vehicles(self, request, queryset):
        queryset.update(is_approved=True)
    approve_vehicles.short_description = 'Approve selected vehicles'
    
    def remove_vehicles(self, request, queryset):
        queryset.update(is_approved=False)
    remove_vehicles.short_description = 'Remove selected vehicles'
    
    def mark_reported(self, request, queryset):
        queryset.update(is_reported=True)
    mark_reported.short_description = 'Mark as reported'


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']
    search_fields = ['name']


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']
    search_fields = ['name']


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = ['user', 'vehicle', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__username', 'vehicle__name']


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ['id', 'created_at', 'updated_at']
    filter_horizontal = ['participants']


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ['sender', 'conversation', 'is_read', 'created_at']
    list_filter = ['is_read', 'created_at']
    search_fields = ['sender__username', 'content']
