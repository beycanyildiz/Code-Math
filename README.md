# 🚀 Code-Math: Raycasting Engine

![Engine Preview](assets/preview.png)

## 📌 Proje Hakkında
**Code-Math**, p5.js kullanılarak sıfırdan geliştirilmiş, Wolfenstein 3D tarzı bir **Raycasting (Işın İzleme)** motorudur. Bu proje, herhangi bir 3D kütüphanesi kullanmadan, tamamen matematiksel formüller ve 2D bir grid üzerinden 3D bir dünya illüzyonu yaratma mantığına dayanır.

## ✨ Temel Özellikler
- **DDA (Digital Differential Analyzer) Algoritması:** Işınların duvarlarla çarpışmasını hesaplamak için optimize edilmiş hızlı ve hassas algoritma.
- **Balık Gözü (Fish-eye) Düzeltmesi:** Kenarlardaki distorsiyonu önlemek için kosinüs tabanlı açı düzeltmesi.
- **Smooth Movement:** WASD ve Ok tuşları ile akıcı hareket ve rotasyon.
- **Dinamik Gölgelendirme:** Mesafeye bağlı olarak duvarların koyulaşması (Sis efekti).
- **Retro Estetik:** CRT tarama çizgileri ve glitche sahip açılış ekranı.
- **Mini Harita:** Gerçek zamanlı konum ve bakış açısı takibi.

## 🛠️ Teknik Detaylar
Motor şu temel matematiksel prensipleri kullanır:
1. **Projeksiyon Düzlemi:** 2D koordinatların 3D dikey çizgilere dönüştürülmesi.
2. **Trigonometrik Hesaplamalar:** `cos()` ve `sin()` fonksiyonları ile oyuncu bakış yönü ve ışın açısı tespiti.
3. **Wall Sliding:** Duvarlara çarpıldığında takılmadan kaymayı sağlayan çarpışma algılama sistemi.

## 🚀 Kurulum ve Çalıştırma
Projeyi yerel bilgisayarınızda çalıştırmak için:
1. Bu depoyu klonlayın:
   ```bash
   git clone https://github.com/beycanyildiz/Code-Math.git
   ```
2. `index.html` dosyasını herhangi bir modern tarayıcıda açın.

## 🎮 Kontroller
- **W / UP:** İleri git
- **S / DOWN:** Geri git
- **A:** Sola kay (Strafe)
- **D:** Sağa kay (Strafe)
- **Sol / Sağ Ok:** Dönüş yap
- **ENTER:** Başlangıç ekranını geç

## 📜 Lisans
Bu proje **MIT Lisansı** altında lisanslanmıştır.
