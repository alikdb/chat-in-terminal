
# YouTube Terminal Chat

Terminal üzerinden YouTube canlı yayın chat'ini takip etmek ve mesaj göndermek için basit bir Node.js aracı.

## Özellikler

- Canlı yayın mesajlarını anlık (polling) olarak terminale basar.
- Terminalden mesaj yazıp gönderilmesini sağlar.
- OAuth2 ile güvenli giriş yapar.
- Renkli terminal arayüzü (Chalk) ile okunabilirliği artırır.

## Kurulum

Bu depoyu klonlayın veya dosyaları indirin.

Bağımlılıkları yükleyin:

```bash
npm install
```

`chalk` kütüphanesinin doğru sürümünü kullandığınızdan emin olun (CommonJS için v4):

```bash
npm install chalk@4.1.2
```

## Google Cloud Kurulumu (Kritik)

Bu aracın çalışması için kendi Google Cloud projenizden API yetkisi almanız gerekiyor:

1. [Google Cloud Console](https://console.cloud.google.com/) üzerinden yeni bir proje oluşturun.
2. **YouTube Data API v3** servisini etkinleştirin.
3. **OAuth Consent Screen** ayarlarını yapın (Test kullanıcısı olarak kendi e-postanızı eklemeyi unutmayın).
4. **Credentials** kısmından bir **OAuth Client ID** (Desktop App) oluşturun.
5. İndirdiğiniz JSON dosyasının adını `client_secrets.json` olarak değiştirin ve proje ana dizinine atın.

## Kullanım

Uygulamayı başlatın:

```bash
node app.js
```

1. İlk çalıştırmada terminal size bir URL verecektir. Tarayıcıda açıp izin verdikten sonra gelen kodu terminale yapıştırın.
2. Bu işlemden sonra `token.json` oluşur ve bir daha giriş yapmanız gerekmez.
3. Bağlanmak istediğiniz yayının **Video ID**'sini (URL'deki `v=` kısmı) girin.
4. Chat akmaya başladığında, terminale mesajınızı yazıp **Enter**'a basarak gönderim yapabilirsiniz.
5. Çıkış yapmak için `/exit` yazabilir veya `Ctrl+C` kullanabilirsiniz.

## Notlar

> ⚠️ **Kota:** YouTube API'nin günlük **10.000** birimlik ücretsiz kotası vardır. Mesaj okumak **1 birim**, mesaj göndermek **50 birim** harcar.

> 🔒 **Güvenlik:** `client_secrets.json` ve `token.json` dosyalarını asla public depolarda (GitHub vb.) paylaşmayın. `.gitignore` dosyasına eklidir.
