# Firebase Firestore Şeması Tasarımı

## Koleksiyonlar ve Doküman Yapıları

### 1. Kullanıcılar (users)

```
users/
├── {userId}
│   ├── email: string
│   ├── displayName: string
│   ├── profilePicture: string
│   ├── travelPreferences: object
│   │   ├── budgetRange: {min: number, max: number}
│   │   ├── interests: array<string>
│   │   ├── travelStyle: string
│   │   ├── transportationPreferences: array<string>
│   │   └── pace: string (slow/moderate/fast)
│   ├── createdAt: timestamp
│   └── updatedAt: timestamp
```

### 2. Seyahat Planları (travelPlans)

```
travelPlans/
├── {planId}
│   ├── userId: string (reference)
│   ├── title: string
│   ├── destination: string
│   ├── startDate: timestamp
│   ├── endDate: timestamp
│   ├── budget: number
│   ├── status: string (draft/finalized/archived)
│   ├── createdAt: timestamp
│   ├── updatedAt: timestamp
│   └── itineraries: subcollection
│       └── {dayId}
│           ├── dayNumber: number
│           ├── date: timestamp
│           ├── activities: array<object>
│           │   ├── name: string
│           │   ├── description: string
│           │   ├── time: string
│           │   ├── location: string
│           │   └── estimatedCost: number
│           └── meals: array<object>
│               ├── type: string (breakfast/lunch/dinner)
│               ├── restaurant: string
│               ├── cuisine: string
│               └── estimatedCost: number
```

### 3. Konaklama Seçenekleri (accommodations)

```
accommodations/
├── {accommodationId}
│   ├── planId: string (reference)
│   ├── name: string
│   ├── type: string (hotel/hostel/airbnb/etc)
│   ├── address: string
│   ├── pricePerNight: number
│   ├── rating: number
│   ├── amenities: array<string>
│   ├── checkInDate: timestamp
│   ├── checkOutDate: timestamp
│   ├── numberOfNights: number
│   └── totalCost: number
```

### 4. Ulaşım (transportation)

```
transportation/
├── {transportId}
│   ├── planId: string (reference)
│   ├── type: string (flight/train/bus/car_rental)
│   ├── from: string
│   ├── to: string
│   ├── departureDate: timestamp
│   ├── arrivalDate: timestamp
│   ├── price: number
│   ├── company: string
│   └── bookingReference: string
```

### 5. Aktiviteler (activities)

```
activities/
├── {activityId}
│   ├── planId: string (reference)
│   ├── category: string (cultural/nature/dining/entertainment)
│   ├── name: string
│   ├── description: string
│   ├── location: string
│   ├── duration: number (in hours)
│   ├── price: number
│   ├── rating: number
│   └── scheduledDate: timestamp
```

### 6. Revizyon İstekleri (revisionRequests)

```
revisionRequests/
├── {revisionId}
│   ├── planId: string (reference)
│   ├── userId: string (reference)
│   ├── requestText: string
│   ├── status: string (pending/completed)
│   ├── createdAt: timestamp
│   ├── completedAt: timestamp
│   └── response: object
│       ├── suggestedChanges: array<object>
│       └── updatedPlan: object
```

## Firestore Güvenlik Kuralları

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Kullanıcı sadece kendi dokümanını okuyabilir/yazabilir
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    
    // Seyahat planları - kullanıcı sadece kendi planlarına erişebilir
    match /travelPlans/{planId} {
      allow read, write: if request.auth.uid == resource.data.userId;
      allow create: if request.auth.uid == request.resource.data.userId;
    }
    
    // Itineraries subcollection
    match /travelPlans/{planId}/itineraries/{dayId} {
      allow read, write: if request.auth.uid == get(/databases/$(database)/documents/travelPlans/$(planId)).data.userId;
    }
    
    // Konaklama - kullanıcı kendi planının konaklama bilgisine erişebilir
    match /accommodations/{accommodationId} {
      allow read, write: if request.auth.uid == get(/databases/$(database)/documents/travelPlans/$(resource.data.planId)).data.userId;
    }
    
    // Ulaşım
    match /transportation/{transportId} {
      allow read, write: if request.auth.uid == get(/databases/$(database)/documents/travelPlans/$(resource.data.planId)).data.userId;
    }
    
    // Aktiviteler
    match /activities/{activityId} {
      allow read, write: if request.auth.uid == get(/databases/$(database)/documents/travelPlans/$(resource.data.planId)).data.userId;
    }
    
    // Revizyon İstekleri
    match /revisionRequests/{revisionId} {
      allow read, write: if request.auth.uid == resource.data.userId;
      allow create: if request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## Kimlik Doğrulama
- **Yöntem**: Firebase Authentication
- **Seçenekler**:
  - [ ] Google Sign-In
  - [ ] E-posta/Şifre
  - [ ] Her ikisi de (Önerilen)

## Gerçek Zamanlı Güncellemeler
- Seyahat planı düzenlemeleri gerçek zamanlı güncellenecek
- Revizyon istekleri gerçek zamanlı bildirilecek
- İtinerary değişiklikleri anlık yansıtılacak
