# Seyahat Planlama Platformu - Geliştirme Rehberi

## Aşama 1: Firestore Şeması Tasarlama (Yapılması Gerekli)

### Adım 1: Şema İnceleme
1. [database/FIRESTORE_SCHEMA.md](database/FIRESTORE_SCHEMA.md) dosyasını inceleyin
2. Gerekirse Google Gemini ile şemayı iyileştirin
3. Değişiklikleri [PROCESS_LOG.md](PROCESS_LOG.md) içine kaydedin

**İpucu**: Firebase'de başlamadan önce şemanız tamamen hazır olmalı. Sonradan değişiklik yapmak zor olabilir.

---

## Aşama 2: UI/UX Tasarımı (Google Stitch ile)

### Adım 1: Stitch'e Erişim
1. Google Stitch web sitesine gidin
2. Doğal dil komutlarıyla aşağıdaki sayfalar için wireframe oluşturun:

### Tasarlanacak Sayfalar

#### 1. **Giriş/Kayıt (Authentication Page)**
- E-posta veya Google ile giriş/kayıt
- Şifre sıfırlama bağlantısı

#### 2. **Profil Oluşturma (User Profile)**
- Ad, soyad, profil fotoğrafı
- Seyahat alışkanlıkları (hız tercihi: yavaş/orta/hızlı)
- İlgi alanları (multi-select: kültür, doğa, gastronomi, eğlence)
- Ulaşım tercihleri (uçak, tren, otobüs, araba)

#### 3. **Seyahat Kriterleri Formu**
- Varış noktası (text input + autocomplete)
- Başlangıç tarihi ve bitiş tarihi
- Bütçe (slider veya input)
- İlgi alanları (checkboxes)
- Özel istekler (textarea)

#### 4. **Seyahat Planı Gösterimi**
- Günlük itinerary kartları (collapsible)
- Her gün için:
  - Sabah aktivitesi
  - Öğle yemeği önerisi
  - Öğleden sonra aktivitesi
  - Akşam yemeği önerisi
  - Konaklama bilgisi
- Toplam bütçe özeti
- Ulaşım bilgileri

#### 5. **Plan Revizyon Arayüzü**
- İsteği yazma alanı (textarea)
- Gönder butonu
- Önceki revizyonları görüntüleme

#### 6. **Dashboard/Ana Sayfa**
- Hoşgeldin mesajı
- Aktif planlar listesi
- "Yeni Plan Oluştur" butonu
- Geçmiş planlar

### Adım 2: Stitch Çıktısını İnceleme
1. Stitch tarafından üretilen wireframe'leri inceleyin
2. Gerekirse revizyonlar talep edin
3. Tasarım kararlarını [PROCESS_LOG.md](PROCESS_LOG.md) içine kaydedin:
   - Hangi sayfalar tasarımlandı?
   - Hangileri değiştirildi ve neden?
   - Stitch çıktısı ile revize edilen tasarımlar arasındaki farklar nelerdir?

### Adım 3: Tasarımları Kaydedin
1. Screenshot alıp [design/](design/) klasörüne kaydedin
2. Her tasarımı açıklayan kısa notlar yazın

---

## Aşama 3: Kod Geliştirme (Google AI Studio ile)

### Teknoloji Stack (Tavsiye Edilen)
```
Frontend: React/Vue/Svelte
Backend: Firebase Cloud Functions (opsiyonel)
Database: Firebase Firestore
Auth: Firebase Authentication
Deployment: Google Cloud / Netlify / Vercel
```

### Adım 1: Proje Kurulumu
1. Google AI Studio'yu açın (https://aistudio.google.com)
2. Aşağıdaki prompt'u kullanarak başlangıç kodunu üretin:

```
"Bana React + Firebase ile seyahat planlama uygulaması için başlangıç kodu yaz.
Özellikleri:
1. Firebase Authentication (Google + Email/Password)
2. Firestore entegrasyonu
3. Responsive tasarım (Tailwind CSS)
4. Routing (React Router)
5. State yönetimi (Context API veya Zustand)

Dosya yapısı:
- src/components/
- src/pages/
- src/hooks/
- src/utils/
- src/firebase.js
"
```

### Adım 2: Bileşen Geliştirme
Sırasıyla geliştiriniz:
1. **Firebase Kurulumu**
   - Firebase config
   - Authentication setup
   - Firestore initialize

2. **Auth Bileşenleri**
   - Login/Register
   - Password Reset
   - Auth Guard

3. **Profile Bileşenleri**
   - Profile Creation
   - Profile Edit
   - Preferences Setting

4. **Trip Planning Bileşenleri**
   - Trip Creation Form
   - Trip Display
   - Itinerary Manager

5. **Revision Bileşenleri**
   - Revision Request Form
   - Revision History

### Adım 3: Her Bileşen için
1. AI ile kodu oluşturun
2. **ÖNEMLI: Kodu okuyu ve anlayın. Anlamadığınız kodu kullanmayın!**
3. Kod incelemesini [PROCESS_LOG.md](PROCESS_LOG.md) içine kaydedin:
   - Bileşen adı
   - AI tarafından üretilen kod özeti
   - Yapılan insan müdahaleleri
   - Anlaşılamayan veya değiştirilen kısımlar

### Adım 4: Firestore Güvenlik Kuralları
1. [database/FIRESTORE_SCHEMA.md](database/FIRESTORE_SCHEMA.md) içindeki kuralları inceleyin
2. Google AI Studio ile kuralları iyileştirin
3. **KRİTİK**: `allow read, write: if true` açık erişim KABUL EDİLMEYECEKTİR
4. Değişiklikleri [PROCESS_LOG.md](PROCESS_LOG.md) içine kaydedin

---

## Aşama 4: Test (Google AI Studio ile)

### Test Senaryoları

#### Muasır Yol (Happy Path)
1. Kullanıcı kaydolma ve giriş yapma
2. Profil bilgileri doldurmak
3. Seyahat planı oluşturmak
4. Plan görüntülemek
5. Plan revize talebinde bulunmak
6. Revize edilen planı görüntülemek

#### Hata Durumları
1. Hatalı e-posta girişi
2. Güçsüz şifre
3. Eksik form alanları
4. Geçersiz tarih girişi
5. Bütçe aşma
6. Yetkisiz erişim

### Test Yazma
1. Google AI Studio ile test kodu üretin
2. Testlerin çalıştığını doğrulayın
3. Sonuçları [PROCESS_LOG.md](PROCESS_LOG.md) içine kaydedin

```
Örnek AI Prompt:
"React Testing Library ve Jest kullanarak, 
seyahat planı oluşturma fonksiyonu için 
test senaryoları yaz. 
Testler: başarılı oluşturma, bütçe aşma, 
eksik alan validasyonu."
```

---

## Aşama 5: Deployment (Google Cloud Console)

### Adım 1: Google Cloud Projesi
1. Google Cloud Console'a gidin
2. Yeni bir proje oluşturun
3. Projenin adını "trip-planner" yapın

### Adım 2: Deployment
1. Google AI Studio'dan Cloud Deploy seçeneğini kullanın
2. **Veya** elle deploy etmek için:
   - Firebase Hosting'i enable edin
   - Kodu GitHub'a push edin
   - GitHub Actions ile deploy edin

### Adım 3: Dokümantasyon
Her adımı ekran görüntüleriyle [DEPLOYMENT.md](DEPLOYMENT.md) dosyasına kaydedin:
1. Proje oluşturma
2. Firebase Firestore setup
3. Authentication konfigürasyonu
4. Deployment prosesi
5. Son Cloud Console URL'i

---

## Önemli Notlar

✅ **YAPMANIZ GEREKENLER**:
- Tüm yapılan değişiklikleri [PROCESS_LOG.md](PROCESS_LOG.md) içine kaydedin
- AI çıktısını okuyanız ve anlayın
- Firestore güvenlik kurallarını kritik gözle değerlendirin
- Testlerin çalıştığını doğrulayın
- Her adımı belgelendirin

❌ **YAPMMANIZ GEREKENLER**:
- Açık erişim kuralları (`allow read, write: if true`) kullanmayın
- AI çıktısını anlamamdan direkt kullanmayın
- Testleri çalıştırmadan rasgele kabul etmeyin
- Dokümantasyonu ihmal etmeyin

---

## Hızlı Başlangıç Checklist

- [ ] Firestore şeması tasarlandı
- [ ] Stitch ile UI tasarımları oluşturuldu
- [ ] Tasarım kararları dokumente edildi
- [ ] React + Firebase projesi kuruldu
- [ ] Auth bileşenleri geliştirildi
- [ ] Profile bileşenleri geliştirildi
- [ ] Trip planning bileşenleri geliştirildi
- [ ] Firestore güvenlik kuralları yazıldı
- [ ] Testler yazıldı ve çalıştırıldı
- [ ] Google Cloud'a deploy edildi
- [ ] Tüm dokümantasyon tamamlandı

---

## İletişim ve Destek

Her aşamada sorularınız olursa:
1. Google AI Studio'yu kullanarak sorunuzu sorun
2. Cevapları [PROCESS_LOG.md](PROCESS_LOG.md) içine kaydedin
3. Çözümü deneyin ve sonucu kaydedin
